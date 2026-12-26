export var SIDE_FILTERS = ['paternal', 'maternal', 'both']
export var DEFAULT_SIDE_FILTER = 'paternal'

export function isMemberVisible(member, sideFilter) {
  if (sideFilter === 'both') return true
  if (!member.side) return true
  return member.side === sideFilter
}

export function filterMembersBySide(members, sideFilter) {
  return (members || []).filter(function (member) {
    return isMemberVisible(member, sideFilter)
  })
}
