// The quotes our API serves. Kept in a plain array to keep the project small.
// Each quote has a numeric id, the text, the author, and tags for filtering.
// (A bigger version could move this into a MongoDB collection.)

export const quotes = [
  { id: 1, text: "Premature optimization is the root of all evil.", author: "Donald Knuth", tags: ["programming"] },
  { id: 2, text: "Talk is cheap. Show me the code.", author: "Linus Torvalds", tags: ["programming"] },
  { id: 3, text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra", tags: ["programming", "wisdom"] },
  { id: 4, text: "First, solve the problem. Then, write the code.", author: "John Johnson", tags: ["programming"] },
  { id: 5, text: "Make it work, make it right, make it fast.", author: "Kent Beck", tags: ["programming"] },
  { id: 6, text: "The best way to predict the future is to invent it.", author: "Alan Kay", tags: ["wisdom", "motivation"] },
  { id: 7, text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler", tags: ["programming"] },
  { id: 8, text: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House", tags: ["programming"] },
  { id: 9, text: "Fix the cause, not the symptom.", author: "Steve Maguire", tags: ["programming", "wisdom"] },
  { id: 10, text: "The only way to do great work is to love what you do.", author: "Steve Jobs", tags: ["motivation"] },
  { id: 11, text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant", tags: ["motivation", "wisdom"] },
  { id: 12, text: "Done is better than perfect.", author: "Sheryl Sandberg", tags: ["motivation"] },
  { id: 13, text: "A journey of a thousand miles begins with a single step.", author: "Lao Tzu", tags: ["wisdom", "motivation"] },
  { id: 14, text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn", tags: ["motivation"] },
  { id: 15, text: "Stay hungry, stay foolish.", author: "Steve Jobs", tags: ["motivation"] },
];