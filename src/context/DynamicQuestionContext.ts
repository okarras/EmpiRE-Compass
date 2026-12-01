// Barrel: keeps the original import path stable while the context object, hook
// and types live in a non-component module (required by react-refresh).
import { useDynamicQuestion } from './dynamicQuestionContextValue';

export * from './dynamicQuestionContextValue';
export { DynamicQuestionProvider } from './DynamicQuestionProvider';
export default useDynamicQuestion;
