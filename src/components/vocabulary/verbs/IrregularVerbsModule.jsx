import { useState } from 'react'
import { speak } from '../../../services/tts.js'
import SearchInput from '../../SearchInput.jsx'
import WordDetail from '../shared/WordDetail.jsx'

var ALL = 'all'

function normalize(text) {
  return String(text || '').toLowerCase()
}

function matchesSearch(member, query) {
  if (!query) return true
  var q = normalize(query)
  return normalize(member.en).indexOf(q) !== -1 ||
    normalize(member.es).indexOf(q) !== -1 ||
    normalize(member.past).indexOf(q) !== -1 ||
    normalize(member.participle).indexOf(q) !== -1
}

function findMember(members, id) {
  for (var i = 0; i < members.length; i++) {
    if (members[i].id === id) return members[i]
  }
  return members[0] || null
}

function pronunciationText(member) {
  if (!member) return ''
  if (member.past && member.participle) {
    return member.en + ', ' + member.past + ', ' + member.participle
  }
  return member.en
}

function formsLabel(member) {
  if (!member || !member.past || !member.participle) return ''
  if (member.past === member.en && member.participle === member.en) return ''
  if (member.past === member.participle) return member.past
  return member.past + ' · ' + member.participle
}

export default function IrregularVerbsModule({ category, showTranslation }) {
  var [groupFilter, setGroupFilter] = useState(ALL)
  var [query, setQuery] = useState('')
  var [selectedId, setSelectedId] = useState(category.defaultMemberId || (category.members[0] && category.members[0].id) || '')
  var [playingId, setPlayingId] = useState('')
  var [collapsedGroups, setCollapsedGroups] = useState({})

  var groups = category.groups || []
  var isSearching = normalize(query).length > 0

  function filteredMembers() {
    return (category.members || []).filter(function (member) {
      if (groupFilter !== ALL && member.group !== groupFilter) return false
      return matchesSearch(member, query)
    })
  }

  var visible = filteredMembers()
  var selectedMember = findMember(visible, selectedId)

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

  function changeGroup(next) {
    if (next === groupFilter) return
    stopAudio()
    var nextVisible = (category.members || []).filter(function (member) {
      if (next !== ALL && member.group !== next) return false
      return matchesSearch(member, query)
    })
    ensureSelection(nextVisible)
    if (next !== ALL) {
      setCollapsedGroups(function (prev) {
        if (!prev[next]) return prev
        var copy = Object.assign({}, prev)
        delete copy[next]
        return copy
      })
    }
    setGroupFilter(next)
  }

  function handleSearch(value) {
    stopAudio()
    var nextVisible = (category.members || []).filter(function (member) {
      if (groupFilter !== ALL && member.group !== groupFilter) return false
      return matchesSearch(member, value)
    })
    ensureSelection(nextVisible)
    setQuery(value)
  }

  function ensureSelection(nextVisible) {
    var selectedVisible = nextVisible.some(function (member) { return member.id === selectedId })
    if (!selectedVisible) {
      var defaultId = category.defaultMemberId
      var defaultVisible = nextVisible.some(function (member) { return member.id === defaultId })
      setSelectedId(defaultVisible ? defaultId : (nextVisible[0] && nextVisible[0].id) || '')
    }
  }

  function playMember(member) {
    if (!member) return
    setPlayingId(member.id)
    speak(pronunciationText(member), {
      lang: 'en',
      onEnd: function () { setPlayingId('') },
    })
  }

  function toggleGroup(groupId) {
    setCollapsedGroups(function (prev) {
      var copy = Object.assign({}, prev)
      if (copy[groupId]) {
        delete copy[groupId]
      } else {
        copy[groupId] = true
      }
      return copy
    })
  }

  function isCollapsed(groupId) {
    return !isSearching && collapsedGroups[groupId] === true
  }

  var visibleGroups = groups.filter(function (group) {
    return visible.some(function (member) { return member.group === group.id })
  })

  function membersForGroup(groupId) {
    return visible.filter(function (member) { return member.group === groupId })
  }

  return (
    <div className="verbs-module">
      <div className="verbs-toolbar">
        <div className="family-side-filter">
          <span className="search-label">Type</span>
          <div className="family-side-options" role="group" aria-label="Verb pattern filter">
            <button
              type="button"
              className={'chip family-side-chip' + (groupFilter === ALL ? ' is-active' : '')}
              aria-pressed={groupFilter === ALL}
              onClick={function () { changeGroup(ALL) }}
            >
              All
            </button>
            {groups.map(function (group) {
              var isActive = groupFilter === group.id
              return (
                <button
                  key={group.id}
                  type="button"
                  className={'chip family-side-chip' + (isActive ? ' is-active' : '')}
                  aria-pressed={isActive}
                  onClick={function () { changeGroup(group.id) }}
                >
                  {group.label}
                </button>
              )
            })}
          </div>
        </div>
        <div className="verbs-search">
          <SearchInput
            value={query}
            placeholder="Search verb"
            ariaLabel="Search irregular verbs"
            id="verbs-search"
            onChange={function (event) { handleSearch(event.target.value) }}
          />
        </div>
      </div>

      <div className="family-layout">
        <div className="family-tree-panel verbs-panel">
          {visibleGroups.length === 0 ? (
            <p className="small-note">No verbs found.</p>
          ) : (
            visibleGroups.map(function (group) {
              var members = membersForGroup(group.id)
              var collapsed = isCollapsed(group.id)
              var contentId = 'verb-group-' + group.id
              return (
                <div key={group.id} className="verb-group">
                  <h3 className="verb-group-heading-wrap">
                    <button
                      type="button"
                      className="verb-group-heading"
                      aria-expanded={!collapsed}
                      aria-controls={contentId}
                      onClick={function () { toggleGroup(group.id) }}
                    >
                      <span className="verb-group-title">{group.label}</span>
                      <span className="verb-group-count">{members.length}</span>
                      <span className="verb-group-chevron" aria-hidden="true">{collapsed ? '+' : '-'}</span>
                    </button>
                  </h3>
                  <div id={contentId}>
                    {!collapsed ? (
                      <div className="verb-grid">
                        {members.map(function (member) {
                          var isActive = selectedMember && selectedMember.id === member.id
                          var forms = formsLabel(member)
                          return (
                            <button
                              key={member.id}
                              type="button"
                              className={'verb-card' + (isActive ? ' is-active' : '')}
                              aria-pressed={isActive}
                              onClick={function () { selectMember(member.id) }}
                            >
                              <span className="verb-name">{member.en}</span>
                              {forms ? <span className="verb-card-forms">{forms}</span> : null}
                              {showTranslation ? <span className="verb-es">{member.es}</span> : null}
                            </button>
                          )
                        })}
                      </div>
                    ) : null}
                  </div>
                </div>
              )
            })
          )}
          <p className="small-note family-tree-hint">
            {showTranslation
              ? 'Tap a verb to see its forms, meaning and hear it.'
              : 'Tap a verb to see its forms and hear it. Turn on Show translation to see the meaning.'}
          </p>
        </div>
        <WordDetail
          member={selectedMember}
          playing={selectedMember && playingId === selectedMember.id}
          showTranslation={showTranslation}
          onPlay={function () { playMember(selectedMember) }}
        />
      </div>
    </div>
  )
}
