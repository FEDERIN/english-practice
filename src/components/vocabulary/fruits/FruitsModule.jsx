import { useState } from 'react'
import { speak } from '../../../services/tts.js'
import SearchInput from '../../SearchInput.jsx'
import WordDetail from '../shared/WordDetail.jsx'

var ALL = 'all'
var FRUIT_PLACEHOLDER = './vocabulary/fruit-placeholder.svg'

function normalize(text) {
  return String(text || '').toLowerCase()
}

function matchesSearch(member, query) {
  if (!query) return true
  var q = normalize(query)
  return normalize(member.en).indexOf(q) !== -1 || normalize(member.es).indexOf(q) !== -1
}

function findMember(members, id) {
  for (var i = 0; i < members.length; i++) {
    if (members[i].id === id) return members[i]
  }
  return members[0] || null
}

function imageUrlFor(member) {
  return 'https://www.themealdb.com/images/ingredients/' + encodeURIComponent(member.image) + '.png'
}

export default function FruitsModule({ category, showTranslation }) {
  var [groupFilter, setGroupFilter] = useState(ALL)
  var [query, setQuery] = useState('')
  var [selectedId, setSelectedId] = useState(category.defaultMemberId || (category.members[0] && category.members[0].id) || '')
  var [playingId, setPlayingId] = useState('')
  var [collapsedGroups, setCollapsedGroups] = useState({})
  var [failedImages, setFailedImages] = useState({})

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
    speak(member.en, {
      lang: 'en',
      onEnd: function () { setPlayingId('') },
    })
  }

  function markImageFailed(id) {
    setFailedImages(function (prev) {
      if (prev[id]) return prev
      var copy = Object.assign({}, prev)
      copy[id] = true
      return copy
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
    <div className="fruits-module">
      <div className="fruits-toolbar">
        <div className="family-side-filter">
          <span className="search-label">Type</span>
          <div className="family-side-options" role="group" aria-label="Fruit type filter">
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
        <div className="fruits-search">
          <SearchInput
            value={query}
            placeholder="Search fruit"
            ariaLabel="Search fruits"
            id="fruits-search"
            onChange={function (event) { handleSearch(event.target.value) }}
          />
        </div>
      </div>

      <div className="family-layout">
        <div className="family-tree-panel fruits-panel">
          {visibleGroups.length === 0 ? (
            <p className="small-note">No fruits found.</p>
          ) : (
            visibleGroups.map(function (group) {
              var members = membersForGroup(group.id)
              var collapsed = isCollapsed(group.id)
              var contentId = 'fruit-group-' + group.id
              return (
                <div key={group.id} className="fruit-group">
                  <h3 className="fruit-group-heading-wrap">
                    <button
                      type="button"
                      className="fruit-group-heading"
                      aria-expanded={!collapsed}
                      aria-controls={contentId}
                      onClick={function () { toggleGroup(group.id) }}
                    >
                      <span className="fruit-group-title">{group.label}</span>
                      <span className="fruit-group-count">{members.length}</span>
                      <span className="fruit-group-chevron" aria-hidden="true">{collapsed ? '+' : '−'}</span>
                    </button>
                  </h3>
                  <div id={contentId}>
                    {!collapsed ? (
                      <div className="fruit-grid">
                        {members.map(function (member) {
                          var isActive = selectedMember && selectedMember.id === member.id
                          var imageFailed = failedImages[member.id] === true
                          return (
                            <button
                              key={member.id}
                              type="button"
                              className={'fruit-card' + (isActive ? ' is-active' : '')}
                              aria-pressed={isActive}
                              onClick={function () { selectMember(member.id) }}
                            >
                              {imageFailed ? (
                                <img
                                  className="fruit-img"
                                  src={FRUIT_PLACEHOLDER}
                                  alt="Fruits"
                                  width="56"
                                  height="56"
                                />
                              ) : (
                                <img
                                  className="fruit-img"
                                  src={imageUrlFor(member)}
                                  alt=""
                                  crossOrigin="anonymous"
                                  loading="lazy"
                                  width="56"
                                  height="56"
                                  onError={function () { markImageFailed(member.id) }}
                                />
                              )}
                              <span className="fruit-name">{member.en}</span>
                              {showTranslation ? <span className="fruit-es">{member.es}</span> : null}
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
              ? 'Tap a fruit to see its name, meaning and hear it.'
              : 'Tap a fruit to see its name and hear it. Turn on Show translation to see the meaning.'}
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
