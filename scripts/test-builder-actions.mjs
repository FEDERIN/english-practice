import assert from 'node:assert/strict'
import { useBuilderActions } from '../src/hooks/useBuilderActions.js'

var passed = 0
function check(name, fn) {
  fn()
  passed++
  console.log('  ok - ' + name)
}

function makeParams(overrides) {
  var state = {
    tenseId: 'present_simple',
    activeCombination: { subjectId: 'i', verbId: 'work', timeId: 'every_day', complementId: 'none', timeText: 'every day', infinitiveVerbId: null, durationId: 'none' },
    selectedTimeText: 'every day',
    availableVerbs: [{ id: 'work', base: 'work', third: 'works', ing: 'working', past: 'worked', participle: 'worked' }, { id: 'study', base: 'study', third: 'studies', ing: 'studying', past: 'studied', participle: 'studied', takesInfinitive: true }],
    availableComplements: [{ id: 'none' }, { id: 'book__a', text: 'a book' }],
    displayedVerbs: [{ id: 'work', base: 'work' }],
    displayedInfinitiveVerbs: [],
    calls: {
      setTenseId: [],
      setCombination: [],
      setPiecesCopied: [],
      setRuleNotice: [],
      setVerbSearch: [],
      setInfinitiveVerbSearch: [],
      setTimeSearch: [],
      setComplementSearch: [],
      setDurationSearch: [],
      setDisplayedVerbs: [],
      setDisplayedInfinitiveVerbs: [],
      setDisplayedTimes: [],
    },
  }

  var params = {
    tenseId: state.tenseId,
    activeCombination: state.activeCombination,
    selectedTimeText: state.selectedTimeText,
    availableVerbs: state.availableVerbs,
    availableComplements: state.availableComplements,
    displayedVerbs: state.displayedVerbs,
    displayedInfinitiveVerbs: state.displayedInfinitiveVerbs,
    setTenseId: function (v) { state.calls.setTenseId.push(v) },
    setCombination: function (v) { state.calls.setCombination.push(v) },
    setPiecesCopied: function (v) { state.calls.setPiecesCopied.push(v) },
    setRuleNotice: function (v) { state.calls.setRuleNotice.push(v) },
    setVerbSearch: function (v) { state.calls.setVerbSearch.push(v) },
    setInfinitiveVerbSearch: function (v) { state.calls.setInfinitiveVerbSearch.push(v) },
    setTimeSearch: function (v) { state.calls.setTimeSearch.push(v) },
    setComplementSearch: function (v) { state.calls.setComplementSearch.push(v) },
    setDurationSearch: function (v) { state.calls.setDurationSearch.push(v) },
    setDisplayedVerbs: function (v) { state.calls.setDisplayedVerbs.push(v) },
    setDisplayedInfinitiveVerbs: function (v) { state.calls.setDisplayedInfinitiveVerbs.push(v) },
    setDisplayedTimes: function (v) { state.calls.setDisplayedTimes.push(v) },
  }

  Object.assign(params, overrides || {})
  return { params: params, calls: state.calls, state: state }
}

console.log('Builder actions')

check('handleVerbSearch delegates to setPart transition (clears time/complement/duration and resets notice/piecesCopied)', function () {
  var ctx = makeParams()
  var actions = useBuilderActions(ctx.params)

  actions.handleVerbSearch('study')

  assert.deepEqual(ctx.calls.setVerbSearch, ['study'])
  assert.equal(ctx.calls.setCombination.length, 1)
  var updated = ctx.calls.setCombination[0]
  assert.equal(updated.verbId, 'study')
  assert.equal(updated.timeId, 'none')
  assert.equal(updated.complementId, 'none')
  assert.equal(updated.durationId, 'none')
  assert.equal(updated.infinitiveVerbId, null)
  assert.deepEqual(ctx.calls.setRuleNotice, [''])
  assert.deepEqual(ctx.calls.setPiecesCopied, [false])
})

check('handleInfinitiveVerbSearch selects from availableInfinitiveVerbs and updates search text', function () {
  var ctx = makeParams({
    availableInfinitiveVerbs: [
      { id: 'travel', base: 'travel', third: 'travels', ing: 'traveling', past: 'traveled', participle: 'traveled' },
      { id: 'work', base: 'work', third: 'works', ing: 'working', past: 'worked', participle: 'worked' },
    ],
  })
  var actions = useBuilderActions(ctx.params)

  actions.handleInfinitiveVerbSearch('tr')

  assert.deepEqual(ctx.calls.setInfinitiveVerbSearch, ['tr'])
  assert.equal(ctx.calls.setCombination.length, 1)
  assert.equal(ctx.calls.setCombination[0].infinitiveVerbId, 'travel')
})

check('setPart(infinitiveVerbId, null) clears infinitive through controlled path', function () {
  var ctx = makeParams({
    activeCombination: { subjectId: 'i', verbId: 'want', timeId: 'every_day', complementId: 'none', timeText: 'every day', infinitiveVerbId: 'study', durationId: 'none' },
  })
  var actions = useBuilderActions(ctx.params)

  actions.setPart('infinitiveVerbId', null)

  assert.equal(ctx.calls.setCombination.length, 1)
  assert.equal(ctx.calls.setCombination[0].infinitiveVerbId, null)
  assert.deepEqual(ctx.calls.setRuleNotice, [''])
  assert.deepEqual(ctx.calls.setPiecesCopied, [false])
})

check('setPart(timeId, ...) sets notice when requiresComplement forces a complement', function () {
  var ctx = makeParams({
    tenseId: 'present_simple',
    activeCombination: { subjectId: 'i', verbId: 'work', timeId: 'none', complementId: 'none', timeText: '', infinitiveVerbId: null, durationId: 'none' },
    availableComplements: [{ id: 'none' }, { id: 'book__a', text: 'a book' }],
  })
  var actions = useBuilderActions(ctx.params)

  actions.setPart('timeId', 'currently', 'currently')

  assert.equal(ctx.calls.setCombination.length, 1)
  assert.equal(ctx.calls.setCombination[0].timeId, 'currently')
  assert.equal(ctx.calls.setCombination[0].timeText, 'currently')
  assert.equal(ctx.calls.setCombination[0].complementId, 'book__a')
  assert.equal(ctx.calls.setRuleNotice.length, 1)
  assert.match(ctx.calls.setRuleNotice[0], /requires a complement/i)
})

check('setPart(timeId, none) clears duration when duration requires time reference', function () {
  var ctx = makeParams({
    tenseId: 'present_simple',
    activeCombination: { subjectId: 'i', verbId: 'study', timeId: 'every_day', complementId: 'none', timeText: 'every day', infinitiveVerbId: null, durationId: 'for_two_hours' },
    availableComplements: [{ id: 'none' }, { id: 'math', text: 'math' }],
  })
  var actions = useBuilderActions(ctx.params)

  actions.setPart('timeId', null, '')

  assert.equal(ctx.calls.setCombination.length, 1)
  var updated = ctx.calls.setCombination[0]
  assert.equal(updated.timeId, null)
  assert.equal(updated.durationId, 'none')
  assert.equal(ctx.calls.setRuleNotice.length, 1)
  assert.match(ctx.calls.setRuleNotice[0], /duration was cleared/i)
})

check('reset preserves selected verb and clears transient UI state', function () {
  var ctx = makeParams({
    activeCombination: { subjectId: 'i', verbId: 'study', timeId: 'every_day', complementId: 'none', timeText: 'every day', infinitiveVerbId: null, durationId: 'none' },
  })
  var actions = useBuilderActions(ctx.params)

  actions.reset('past_simple')

  assert.deepEqual(ctx.calls.setTenseId, ['past_simple'])
  assert.equal(ctx.calls.setCombination.length, 1)
  assert.equal(ctx.calls.setCombination[0].verbId, 'study')
  assert.equal(ctx.calls.setCombination[0].timeId, null)
  assert.equal(ctx.calls.setCombination[0].durationId, 'none')
  assert.deepEqual(ctx.calls.setVerbSearch, [''])
  assert.deepEqual(ctx.calls.setInfinitiveVerbSearch, [''])
  assert.deepEqual(ctx.calls.setTimeSearch, [''])
  assert.deepEqual(ctx.calls.setComplementSearch, [''])
  assert.deepEqual(ctx.calls.setDurationSearch, [''])
  assert.deepEqual(ctx.calls.setPiecesCopied, [false])
  assert.deepEqual(ctx.calls.setRuleNotice, [''])
})

check('setPart(complementId, none) clears time when time expression requires complement', function () {
  var ctx = makeParams({
    tenseId: 'present_simple',
    activeCombination: { subjectId: 'i', verbId: 'work', timeId: 'currently', complementId: 'book__a', timeText: 'currently', infinitiveVerbId: null, durationId: 'none' },
    availableComplements: [{ id: 'none' }, { id: 'book__a', text: 'a book' }],
  })
  var actions = useBuilderActions(ctx.params)

  actions.setPart('complementId', 'none')

  assert.equal(ctx.calls.setCombination.length, 1)
  var updated = ctx.calls.setCombination[0]
  assert.equal(updated.complementId, 'none')
  assert.equal(updated.timeId, 'none')
  assert.equal(updated.timeText, '')
  assert.equal(ctx.calls.setRuleNotice.length, 1)
  assert.match(ctx.calls.setRuleNotice[0], /time was cleared/i)
})

check('setPart(complementId, none) also clears duration when cleared time was required by that duration', function () {
  var ctx = makeParams({
    tenseId: 'present_simple',
    activeCombination: { subjectId: 'i', verbId: 'study', timeId: 'every_day', complementId: 'math', timeText: 'every day', infinitiveVerbId: null, durationId: 'for_two_hours' },
    availableComplements: [{ id: 'none' }, { id: 'math', text: 'math' }],
  })
  var actions = useBuilderActions(ctx.params)

  actions.setPart('complementId', 'none')

  assert.equal(ctx.calls.setCombination.length, 1)
  var updated = ctx.calls.setCombination[0]
  assert.equal(updated.complementId, 'none')
  assert.equal(updated.timeId, 'none')
  assert.equal(updated.timeText, '')
  assert.equal(updated.durationId, 'none')
  assert.equal(ctx.calls.setRuleNotice.length, 1)
  assert.match(ctx.calls.setRuleNotice[0], /time was cleared/i)
  assert.match(ctx.calls.setRuleNotice[0], /duration was also cleared/i)
})

console.log('\n' + passed + ' tests passed.')
