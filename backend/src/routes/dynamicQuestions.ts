import { Router } from 'express';
import { db } from '../config/firebase.js';
import {
  validateKeycloakToken,
  AuthenticatedRequest,
} from '../middleware/auth.js';
import { validateRequiredFields } from '../middleware/validation.js';
import { logRequest } from '../services/requestLogger.js';
import { omitKey } from '../../../shared/omitKey.js';

const router = Router();

export interface DynamicQuestion {
  createdBy: string | undefined;
  creatorName: string | undefined;
  status: string;
  id: string;
  name: string;
  timestamp: number;
  isCommunity?: boolean;
  state: {
    question: string;
    sparqlQuery?: string;
    sparqlTranslation?: string;
    queryResults?: unknown[];
    chartHtml?: string;
    questionInterpretation?: string;
    dataCollectionInterpretation?: string;
    dataAnalysisInterpretation?: string;
    processingFunctionCode?: string;
    history?: unknown[];
    templateId?: string;
    templateMapping?: Record<string, unknown>;
    targetClassId?: string;
  };
}

/**
 * Community questions are shown publicly with their creator's name. Never
 * publish an e-mail address there: older questions stored the e-mail as a
 * fallback, so email-like names are dropped on write and on every read.
 */
const publicCreatorName = (name: unknown): string | undefined =>
  typeof name === 'string' && name.trim() && !name.includes('@')
    ? name
    : undefined;

const toPublicQuestion = (
  id: string,
  data: FirebaseFirestore.DocumentData | undefined
): DynamicQuestion =>
  ({
    id,
    ...data,
    creatorName: publicCreatorName(data?.creatorName),
  }) as DynamicQuestion;

router.get('/', async (req, res) => {
  try {
    const limitCount = parseInt(req.query.limit as string) || 50;
    const questionsRef = db
      .collection('DynamicQuestions')
      .orderBy('timestamp', 'desc')
      .limit(limitCount);

    const snapshot = await questionsRef.get();
    const questions: DynamicQuestion[] = [];

    snapshot.forEach((doc) => {
      questions.push(toPublicQuestion(doc.id, doc.data()));
    });

    res.json(questions);
  } catch (error) {
    console.error('Error fetching dynamic questions:', error);
    res.status(500).json({ error: 'Failed to fetch dynamic questions' });
  }
});

router.get('/community', async (req, res) => {
  try {
    const limitCount = parseInt(req.query.limit as string) || 50;
    const questionsRef = db
      .collection('DynamicQuestions')
      .where('isCommunity', '==', true)
      .orderBy('timestamp', 'desc')
      .limit(limitCount);

    const snapshot = await questionsRef.get();
    const questions: DynamicQuestion[] = [];

    snapshot.forEach((doc) => {
      questions.push(toPublicQuestion(doc.id, doc.data()));
    });

    res.json(questions);
  } catch (error) {
    console.error('Error fetching community questions:', error);
    res.status(500).json({ error: 'Failed to fetch community questions' });
  }
});

router.get('/:questionId', async (req, res) => {
  try {
    const { questionId } = req.params;
    const questionRef = db.collection('DynamicQuestions').doc(questionId);
    const questionDoc = await questionRef.get();

    if (!questionDoc.exists) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json(toPublicQuestion(questionDoc.id, questionDoc.data()));
  } catch (error) {
    console.error('Error fetching dynamic question:', error);
    res.status(500).json({ error: 'Failed to fetch dynamic question' });
  }
});

router.post(
  '/',
  validateKeycloakToken,
  validateRequiredFields(['name', 'state']),
  async (req: AuthenticatedRequest, res) => {
    try {
      const questionData: DynamicQuestion = req.body;

      // Validate required fields in state
      if (!questionData.state || !questionData.state.question) {
        return res.status(400).json({
          error: 'state.question is required',
        });
      }

      const isCommunity = questionData.isCommunity === true;
      if (!isCommunity && !req.isAdmin) {
        return res
          .status(403)
          .json({ error: 'Admin access required for non-community questions' });
      }

      // For community submissions, always keep creator from auth context
      const normalizedQuestionData: DynamicQuestion = {
        ...questionData,
        ...(isCommunity
          ? {
              isCommunity: true,
              createdBy: questionData.createdBy || req.userId,
              creatorName: publicCreatorName(questionData.creatorName),
              status: questionData.status || 'pending',
            }
          : {}),
      };

      const questionId =
        questionData.id ||
        `question_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

      const questionRef = db.collection('DynamicQuestions').doc(questionId);

      // Prepare data (exclude id from document data, use it as document ID)
      const questionDocData = omitKey(normalizedQuestionData, 'id');

      await questionRef.set(
        {
          ...questionDocData,
          timestamp: questionData.timestamp || Date.now(),
        },
        { merge: true }
      );

      await logRequest(
        'write',
        'DynamicQuestions',
        questionId,
        true,
        req.userId,
        req.userEmail,
        undefined,
        { method: 'POST' },
        questionDocData
      );

      res.json({ id: questionId, ...questionDocData });
    } catch (error) {
      console.error('Error saving dynamic question:', error);

      await logRequest(
        'write',
        'DynamicQuestions',
        req.body.id || 'unknown',
        false,
        req.userId,
        req.userEmail,
        error instanceof Error ? error.message : 'Unknown error'
      );

      res.status(500).json({ error: 'Failed to save dynamic question' });
    }
  }
);

router.put(
  '/:questionId',
  validateKeycloakToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { questionId } = req.params;
      const questionData: Partial<DynamicQuestion> = req.body;

      const questionRef = db.collection('DynamicQuestions').doc(questionId);
      const questionDoc = await questionRef.get();

      if (!questionDoc.exists) {
        return res.status(404).json({ error: 'Question not found' });
      }

      const existingData = questionDoc.data() as DynamicQuestion;
      const isCommunity = existingData?.isCommunity === true;
      const isOwner = !!req.userId && existingData?.createdBy === req.userId;

      if (!isCommunity && !req.isAdmin) {
        return res
          .status(403)
          .json({ error: 'Admin access required for non-community questions' });
      }

      if (isCommunity && !req.isAdmin && !isOwner) {
        return res.status(403).json({
          error:
            'Only the owner or an admin can update this community question',
        });
      }

      // Remove id from update data
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { id: _id, ...updateData } = questionData;
      if ('creatorName' in updateData) {
        updateData.creatorName = publicCreatorName(updateData.creatorName);
      }

      await questionRef.set(updateData, { merge: true });

      await logRequest(
        'update',
        'DynamicQuestions',
        questionId,
        true,
        req.userId,
        req.userEmail,
        undefined,
        { method: 'PUT' },
        updateData
      );

      res.json({ id: questionId, ...updateData });
    } catch (error) {
      console.error('Error updating dynamic question:', error);

      await logRequest(
        'update',
        'DynamicQuestions',
        req.params.questionId,
        false,
        req.userId,
        req.userEmail,
        error instanceof Error ? error.message : 'Unknown error'
      );

      res.status(500).json({ error: 'Failed to update dynamic question' });
    }
  }
);

router.delete(
  '/:questionId',
  validateKeycloakToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { questionId } = req.params;
      const questionRef = db.collection('DynamicQuestions').doc(questionId);
      const questionDoc = await questionRef.get();

      if (!questionDoc.exists) {
        return res.status(404).json({ error: 'Question not found' });
      }

      const existingData = questionDoc.data() as DynamicQuestion;
      const isCommunity = existingData?.isCommunity === true;
      const isOwner = !!req.userId && existingData?.createdBy === req.userId;

      if (!isCommunity && !req.isAdmin) {
        return res
          .status(403)
          .json({ error: 'Admin access required for non-community questions' });
      }

      if (isCommunity && !req.isAdmin && !isOwner) {
        return res.status(403).json({
          error:
            'Only the owner or an admin can delete this community question',
        });
      }

      await questionRef.delete();

      await logRequest(
        'delete',
        'DynamicQuestions',
        questionId,
        true,
        req.userId,
        req.userEmail
      );

      res.json({ success: true, id: questionId });
    } catch (error) {
      console.error('Error deleting dynamic question:', error);

      await logRequest(
        'delete',
        'DynamicQuestions',
        req.params.questionId,
        false,
        req.userId,
        req.userEmail,
        error instanceof Error ? error.message : 'Unknown error'
      );

      res.status(500).json({ error: 'Failed to delete dynamic question' });
    }
  }
);

/**
 * PATCH /api/dynamic-questions/:questionId/toggle-like
 * Toggle like for current authenticated user (community questions)
 */
router.patch(
  '/:questionId/toggle-like',
  validateKeycloakToken,
  async (req: AuthenticatedRequest, res) => {
    try {
      const { questionId } = req.params;
      const userId = req.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const questionRef = db.collection('DynamicQuestions').doc(questionId);
      const questionDoc = await questionRef.get();

      if (!questionDoc.exists) {
        return res.status(404).json({ error: 'Question not found' });
      }

      const questionData = questionDoc.data() as DynamicQuestion & {
        likedBy?: string[];
        likes?: number;
      };

      const likedBy = Array.isArray(questionData.likedBy)
        ? questionData.likedBy
        : [];
      const hasLiked = likedBy.includes(userId);

      const newLikedBy = hasLiked
        ? likedBy.filter((id) => id !== userId)
        : [...likedBy, userId];

      const likes = newLikedBy.length;

      await questionRef.set(
        {
          likedBy: newLikedBy,
          likes,
        },
        { merge: true }
      );

      return res.json({
        success: true,
        id: questionId,
        likedBy: newLikedBy,
        likes,
      });
    } catch (error) {
      console.error('Error toggling like:', error);
      return res.status(500).json({ error: 'Failed to toggle like' });
    }
  }
);

export default router;
