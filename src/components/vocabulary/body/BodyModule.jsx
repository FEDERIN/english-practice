import { useState } from 'react'
import { speak } from '../../../services/tts.js'
import SearchInput from '../../SearchInput.jsx'
import WordDetail from '../shared/WordDetail.jsx'
import BodyDiagram from './BodyDiagram.jsx'
import { bodyDiagramRegions } from './bodyDiagramRegions.js'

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
          <BodyDiagram
            selectedMemberId={selectedMember && selectedMember.id}
            onSelect={selectFromDiagram}
          />
          <div className="body-diagram-legend" aria-hidden="true">
            <span className="body-legend-item">
              <span className="body-legend-swatch body-legend-swatch-skin"></span>
              Body area
            </span>
            <span className="body-legend-item">
              <span className="body-legend-swatch body-legend-swatch-organ"></span>
              Inside the body
            </span>
          </div>
          <p className="small-note body-diagram-caption">
            {selectedMember
              ? 'Selected: ' + selectedMember.en
              : 'Tap a body area or organ.'}
          </p>
          <details className="body-diagram-list">
            <summary>Choose a part</summary>
            <div className="body-diagram-list-grid" role="group" aria-label="Body diagram parts">
              {bodyDiagramRegions.map(function (region) {
                var isActive = selectedMember && selectedMember.id === region.memberId
                return (
                  <button
                    key={region.memberId}
                    type="button"
                    className={'body-diagram-option' + (isActive ? ' is-active' : '')}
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
