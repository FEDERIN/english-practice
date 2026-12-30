export var complement = {
  "id": "work_on_computer",
  "label": "On the Computer",
  "value": [
    "on the computer",
    "on a computer",
    "on computers"
  ],
  "countable": false,
  "verbs": [
    "work"
  ],
  verbRules: {
    work: {
      timeExpression: 
      {
        blockCategories: ["yearly_frequency","special_occasions"],
        blockIds: ["every_month"]
      },
    },
  },
  "context": "technology",
  "note": "Use for working on a computer."
}
