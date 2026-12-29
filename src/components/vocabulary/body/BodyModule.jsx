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
  return normalize(member.en).indexOf(q) !== -1 || normalize(member.es).indexOf(q) !== -1
}

function findMemberById(members, id) {
  for (var i = 0; i < members.length; i++) {
    if (members[i].id === id) return members[i]
  }
  return null
}

function findMember(members, id) {
  var found = findMemberById(members, id)
  return found || members[0] || null
}

function keyActivate(handler) {
  return function (event) {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault()
      handler()
    }
  }
}

export default function BodyModule({ category, showTranslation }) {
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

  function selectFromDiagram(memberId) {
    var member = findMemberById(category.members || [], memberId)
    if (!member) return
    if (memberId === selectedId) return
    stopAudio()
    var isVisible = visible.some(function (item) { return item.id === memberId })
    if (!isVisible) {
      setQuery('')
      setGroupFilter(ALL)
    }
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
    speak(member.en, {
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

  function regionClass(memberId, extra) {
    return (extra || 'body-region') + (selectedMember && selectedMember.id === memberId ? ' is-active' : '')
  }

  function regionProps(memberId, label) {
    return {
      role: 'button',
      tabIndex: 0,
      className: regionClass(memberId),
      'aria-label': label,
      onClick: function () { selectFromDiagram(memberId) },
      onKeyDown: keyActivate(function () { selectFromDiagram(memberId) }),
    }
  }

  function organProps(memberId, label) {
    return {
      role: 'button',
      tabIndex: 0,
      className: regionClass(memberId, 'body-organ'),
      'aria-label': label,
      onClick: function () { selectFromDiagram(memberId) },
      onKeyDown: keyActivate(function () { selectFromDiagram(memberId) }),
    }
  }

  return (
    <div className="body-module">
      <div className="body-toolbar">
        <div className="family-side-filter">
          <span className="search-label">Area</span>
          <div className="family-side-options" role="group" aria-label="Body area filter">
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
        <div className="body-search">
          <SearchInput
            value={query}
            placeholder="Search body part"
            ariaLabel="Search body parts"
            id="body-search"
            onChange={function (event) { handleSearch(event.target.value) }}
          />
        </div>
      </div>

      <div className="body-layout">
        <div className="body-diagram-panel">
          <p className="eyebrow">Body map</p>
          <svg
            className="body-diagram-svg"
            viewBox="0 0 200 360"
            role="group"
            aria-label="Human body diagram. Tap a body area or organ to see its name."
          >
            <g {...regionProps('head', 'Head')}>
              <ellipse cx="100" cy="46" rx="30" ry="36" />
              <title>Head</title>
            </g>
            <g {...regionProps('neck', 'Neck')}>
              <rect x="88" y="78" width="24" height="20" rx="6" />
              <title>Neck</title>
            </g>
            <g {...regionProps('chest', 'Chest')}>
              <path d="M62 100 Q100 88 138 100 L134 160 Q100 168 66 160 Z" />
              <title>Chest</title>
            </g>
            <g {...regionProps('belly', 'Belly')}>
              <path d="M66 160 Q100 168 134 160 L128 218 Q100 228 72 218 Z" />
              <title>Belly</title>
            </g>
            <g {...regionProps('arm', 'Arm')}>
              <path d="M62 100 L40 108 L24 190 L18 226 L34 230 L46 196 L64 140 Z" />
              <title>Arm</title>
            </g>
            <g {...regionProps('arm', 'Arm')}>
              <path d="M138 100 L160 108 L176 190 L182 226 L166 230 L154 196 L136 140 Z" />
              <title>Arm</title>
            </g>
            <g {...regionProps('hand', 'Hand')}>
              <circle cx="26" cy="240" r="12" />
              <title>Hand</title>
            </g>
            <g {...regionProps('hand', 'Hand')}>
              <circle cx="174" cy="240" r="12" />
              <title>Hand</title>
            </g>
            <g {...regionProps('leg', 'Leg')}>
              <path d="M72 224 L98 224 L94 304 L88 336 L66 336 L70 300 Z" />
              <title>Leg</title>
            </g>
            <g {...regionProps('leg', 'Leg')}>
              <path d="M128 224 L102 224 L106 304 L112 336 L134 336 L130 300 Z" />
              <title>Leg</title>
            </g>
            <g {...regionProps('foot', 'Foot')}>
              <ellipse cx="76" cy="342" rx="16" ry="8" />
              <title>Foot</title>
            </g>
            <g {...regionProps('foot', 'Foot')}>
              <ellipse cx="124" cy="342" rx="16" ry="8" />
              <title>Foot</title>
            </g>
            <g {...organProps('brain', 'Brain')}>
              <ellipse cx="100" cy="42" rx="18" ry="13" />
              <title>Brain</title>
            </g>
            <g {...organProps('heart', 'Heart')}>
              <ellipse cx="87" cy="126" rx="11" ry="11" />
              <title>Heart</title>
            </g>
            <g {...organProps('lung', 'Lung')}>
              <ellipse cx="116" cy="126" rx="14" ry="15" />
              <title>Lung</title>
            </g>
            <g {...organProps('stomach', 'Stomach')}>
              <ellipse cx="91" cy="180" rx="13" ry="10" />
              <title>Stomach</title>
            </g>
            <g {...organProps('liver', 'Liver')}>
              <ellipse cx="115" cy="177" rx="13" ry="9" />
              <title>Liver</title>
            </g>
          </svg>
          <p className="small-note body-diagram-caption">
            {selectedMember
              ? 'Selected: ' + selectedMember.en
              : 'Tap a body area or organ.'}
          </p>
        </div>

        <div className="family-tree-panel body-panel">
          {visibleGroups.length === 0 ? (
            <p className="small-note">No body parts found.</p>
          ) : (
            visibleGroups.map(function (group) {
              var members = membersForGroup(group.id)
              var collapsed = isCollapsed(group.id)
              var contentId = 'body-group-' + group.id
              return (
                <div key={group.id} className="body-group">
                  <h3 className="body-group-heading-wrap">
                    <button
                      type="button"
                      className="body-group-heading"
                      aria-expanded={!collapsed}
                      aria-controls={contentId}
                      onClick={function () { toggleGroup(group.id) }}
                    >
                      <span className="body-group-title">{group.label}</span>
                      <span className="body-group-count">{members.length}</span>
                      <span className="body-group-chevron" aria-hidden="true">{collapsed ? '+' : '-'}</span>
                    </button>
                  </h3>
                  <div id={contentId}>
                    {!collapsed ? (
                      <div className="body-grid">
                        {members.map(function (member) {
                          var isActive = selectedMember && selectedMember.id === member.id
                          return (
                            <button
                              key={member.id}
                              type="button"
                              className={'body-card' + (isActive ? ' is-active' : '')}
                              aria-pressed={isActive}
                              onClick={function () { selectMember(member.id) }}
                            >
                              <span className="body-emoji" aria-hidden="true">{member.emoji}</span>
                              <span className="body-name">{member.en}</span>
                              {showTranslation ? <span className="body-es">{member.es}</span> : null}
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
              ? 'Tap a body part to see its name, translation and hear it.'
              : 'Tap a body part to see its name and hear it. Turn on Show translation to see the Spanish meaning.'}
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
