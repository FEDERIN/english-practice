import { useState } from 'react'
import { speak } from '../../../services/tts.js'
import SearchInput from '../../SearchInput.jsx'
import WordDetail from '../shared/WordDetail.jsx'
import HouseDiagram from './HouseDiagram.jsx'
import { houseDiagramRegions } from './houseDiagramRegions.js'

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

export default function HouseModule({ category, showTranslation }) {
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

  return (
    <div className="house-module">
      <div className="house-toolbar">
        <div className="family-side-filter">
          <span className="search-label">Area</span>
          <div className="family-side-options" role="group" aria-label="House area filter">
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
        <div className="house-search">
          <SearchInput
            value={query}
            placeholder="Search house part"
            ariaLabel="Search house parts"
            id="house-search"
            onChange={function (event) { handleSearch(event.target.value) }}
          />
        </div>
      </div>

      <div className="house-layout">
        <div className="house-diagram-panel">
          <p className="eyebrow">House map</p>
          <output className="house-diagram-output" aria-live="polite">
            {selectedMember ? selectedMember.en : 'Tap a house part'}
          </output>
          <HouseDiagram
            selectedMemberId={selectedMember && selectedMember.id}
            onSelect={selectFromDiagram}
          />
          <details className="house-diagram-list">
            <summary>Choose a part</summary>
            <div className="house-diagram-list-grid" role="group" aria-label="House diagram parts">
              {houseDiagramRegions.map(function (region) {
                var isActive = selectedMember && selectedMember.id === region.memberId
                return (
                  <button
                    key={region.memberId}
                    type="button"
                    className={'house-diagram-option' + (isActive ? ' is-active' : '')}
                    aria-pressed={isActive}
                    onClick={function () { selectFromDiagram(region.memberId) }}
                  >
                    {region.label}
                  </button>
                )
              })}
            </div>
          </details>
        </div>

        <div className="family-tree-panel house-panel">
          {visibleGroups.length === 0 ? (
            <p className="small-note">No house parts found.</p>
          ) : (
            visibleGroups.map(function (group) {
              var members = membersForGroup(group.id)
              var collapsed = isCollapsed(group.id)
              var contentId = 'house-group-' + group.id
              return (
                <div key={group.id} className="house-group">
                  <h3 className="house-group-heading-wrap">
                    <button
                      type="button"
                      className="house-group-heading"
                      aria-expanded={!collapsed}
                      aria-controls={contentId}
                      onClick={function () { toggleGroup(group.id) }}
                    >
                      <span className="house-group-title">{group.label}</span>
                      <span className="house-group-count">{members.length}</span>
                      <span className="house-group-chevron" aria-hidden="true">{collapsed ? '+' : '-'}</span>
                    </button>
                  </h3>
                  <div id={contentId}>
                    {!collapsed ? (
                      <div className="house-grid">
                        {members.map(function (member) {
                          var isActive = selectedMember && selectedMember.id === member.id
                          return (
                            <button
                              key={member.id}
                              type="button"
                              className={'house-card' + (isActive ? ' is-active' : '')}
                              aria-pressed={isActive}
                              onClick={function () { selectMember(member.id) }}
                            >
                              <span className="house-emoji" aria-hidden="true">{member.emoji}</span>
                              <span className="house-name">{member.en}</span>
                              {showTranslation ? <span className="house-es">{member.es}</span> : null}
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
              ? 'Tap a house part to see its name, translation and hear it.'
              : 'Tap a house part to see its name and hear it. Turn on Show translation to see the Spanish meaning.'}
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
