import { useState } from 'react'
import { speak } from '../services/tts.js'
import { DEFAULT_SIDE_FILTER, SIDE_FILTERS, filterMembersBySide } from '../utils/vocabularySide.js'

function findMember(members, id) {
  for (var i = 0; i < members.length; i++) {
    if (members[i].id === id) return members[i]
  }
  return members[0] || null
}

export function useVocabulary(category) {
  var initialId = category.defaultMemberId || (category.members[0] && category.members[0].id) || ''
  var [selectedId, setSelectedId] = useState(initialId)
  var [sideFilter, setSideFilter] = useState(DEFAULT_SIDE_FILTER)
  var [playingId, setPlayingId] = useState('')

  var visibleMembers = filterMembersBySide(category.members, sideFilter)
  var selectedMember = findMember(visibleMembers, selectedId)

  function stopAudio() {
    if (playingId) {
      speak('')
      setPlayingId('')
    }
  }

  function selectMember(memberId) {
    if (memberId === selectedId) return
    stopAudio()
    setSelectedId(memberId)
  }

  function changeSideFilter(nextFilter) {
    if (nextFilter === sideFilter || SIDE_FILTERS.indexOf(nextFilter) === -1) return
    stopAudio()
    var nextVisible = filterMembersBySide(category.members, nextFilter)
    var selectedVisible = nextVisible.some(function (member) { return member.id === selectedId })
    if (!selectedVisible) {
      var defaultId = category.defaultMemberId
      var defaultVisible = nextVisible.some(function (member) { return member.id === defaultId })
      setSelectedId(defaultVisible ? defaultId : (nextVisible[0] && nextVisible[0].id) || '')
    }
    setSideFilter(nextFilter)
  }

  function playMember(member) {
    if (!member) return
    setPlayingId(member.id)
    speak(member.en, {
      lang: 'en',
      onEnd: function () { setPlayingId('') },
    })
  }

  return {
    selectedId,
    selectedMember,
    sideFilter,
    visibleMembers,
    playingId,
    selectMember,
    changeSideFilter,
    playMember,
  }
}
