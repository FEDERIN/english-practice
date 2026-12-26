import { useState } from 'react'
import { speak } from '../services/tts.js'

function findMember(category, id) {
  var members = category.members || []
  for (var i = 0; i < members.length; i++) {
    if (members[i].id === id) return members[i]
  }
  return members[0] || null
}

export function useVocabulary(category) {
  var initialId = category.defaultMemberId || (category.members[0] && category.members[0].id) || ''
  var [selectedId, setSelectedId] = useState(initialId)
  var [playingId, setPlayingId] = useState('')

  var selectedMember = findMember(category, selectedId)

  function selectMember(memberId) {
    if (memberId === selectedId) return
    if (playingId) {
      speak('')
      setPlayingId('')
    }
    setSelectedId(memberId)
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
    playingId,
    selectMember,
    playMember,
  }
}
