import assert from 'node:assert/strict';
import { buildSentence, getTime, getVerb } from '../src/data/sentenceBuilder.js';
import { complement as countryDestination } from '../src/data/complements/country_destination.js';
import { complement as workStudy } from '../src/data/complements/work_study_activities.js';

function makeValueComplement(base, value) {
  return {
    id: base.id + '__' + value.replace(/\s+/g, '_'),
    text: value,
    verbs: base.verbs,
    baseId: base.id,
    value,
    phraseType: base.phraseType || null,
    countable: base.countable,
    applyArticle: base.applyArticle,
  };
}

const itSubject = { id: 'it', name: 'It', text: 'It' };
const weSubject = { id: 'we', name: 'We', text: 'We' };

const fly = getVerb('fly');
const have = getVerb('have');
const everyMondayAfternoon = getTime('every_monday_afternoon');

const destination = makeValueComplement(countryDestination, 'to Malaysia');
const destinationResult = buildSentence('present_simple', itSubject, fly, everyMondayAfternoon, 'affirmative', destination, '', null, null);
assert.deepEqual(destinationResult.roles, ['subject', 'verb', 'prepositional phrase (destination)', 'time expression']);

const nounPhrase = makeValueComplement(workStudy, 'one-hour test');
const nounPhraseResult = buildSentence('present_simple', weSubject, have, null, 'affirmative', nounPhrase, '', null, null);
assert.deepEqual(nounPhraseResult.roles, ['subject', 'verb', 'noun phrase (direct object)']);

console.log('test-phrase-type: ok');
