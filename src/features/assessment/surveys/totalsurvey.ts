import { buildSurvey } from './aisvs/buildSurvey';

/** SurveyJS definition of the AISVS assessment for the given locale (`en` or `pt`). */
const Json = (locale = 'en') => buildSurvey(locale);
export default Json;
