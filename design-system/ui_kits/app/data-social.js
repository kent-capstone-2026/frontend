Object.assign(window.BR_DATA, {
  pages: [
    { id: 'fern', kind: 'store', name: 'Fern & Folio Books', handle: 'fernandfolio', place: 'Portland, OR', tone: 'moss', banner: 'moss', followers: 18400,
      bio: 'Independent bookshop since 1987. Two floors, one cat, far too many plants.',
      shelf: [
        { title: 'The Hidden Life of Trees', author: 'Peter Wohlleben', isbn: '9781771642484', tone: 'moss', note: 'Picked by Juno' },
        { title: 'Piranesi', author: 'Susanna Clarke', isbn: '9781635575637', tone: 'slate', note: 'Book club pick' },
        { title: 'Entangled Life', author: 'Merlin Sheldrake', isbn: '9780525510321', tone: 'ochre', note: 'Picked by Theo' },
        { title: 'Braiding Sweetgrass', author: 'Robin Wall Kimmerer', isbn: '9781571313560', tone: 'moss', note: 'Bestseller in store' },
      ],
      events: [
        { id: 'e1', title: 'Night of short stories', when: 'Thu · 7:00 pm', where: 'In store + live stream', going: 86 },
        { id: 'e2', title: 'Signed stock drop: The Overstory', when: 'Sat · 10:00 am', where: 'In store', going: 210 },
      ],
      groups: [
        { name: 'Fern & Folio Book Club', size: 2340, privacy: 'public', blurb: 'One staff pick a month. Chat all month, meet on the last Sunday.', isbn: '9781635575637', tone: 'slate', title: 'Piranesi' },
        { name: 'Staff Picks Trivia League', size: 890, privacy: 'public', blurb: 'Weekly trivia written by our booksellers.', tone: 'ochre', title: 'Trivia' },
      ] },
    { id: 'lamplight', kind: 'store', name: 'The Lamplight Bookshop', handle: 'lamplightbooks', place: 'Asheville, NC', tone: 'ochre', banner: 'ochre', followers: 9200,
      bio: 'Mysteries, cosy reads and strong coffee in the mountains.',
      shelf: [
        { title: 'The Thursday Murder Club', author: 'Richard Osman', isbn: '9781984880963', tone: 'berry', note: 'Staff favourite' },
        { title: 'Rebecca', author: 'Daphne du Maurier', isbn: '9780380730407', tone: 'berry', note: 'Classic of the month' },
      ],
      events: [{ id: 'e3', title: 'Whodunnit trivia night', when: 'Fri · 8:00 pm', where: 'In store', going: 44 }],
      groups: [{ name: 'Lamplight Mystery Society', size: 1210, privacy: 'private', blurb: 'Members vote on the monthly mystery. Requests reviewed weekly.', isbn: '9781984880963', tone: 'berry', title: 'The Thursday Murder Club' }] },
    { id: 'nora', kind: 'author', name: 'Nora Ellery', handle: 'noraellery', place: 'Author of The Salt Orchard', tone: 'berry', banner: 'berry', followers: 52100,
      bio: 'I write about islands, grief and very stubborn grandmothers. Book three is coming in spring.',
      shelf: [
        { title: 'The Salt Orchard', author: 'Nora Ellery', tone: 'berry', note: 'Newest' },
        { title: 'Weather for Beginners', author: 'Nora Ellery', tone: 'slate', note: 'Debut' },
      ],
      events: [{ id: 'e4', title: 'Live Q&A: The Salt Orchard', when: 'Oct 12 · 6:00 pm', where: 'Online', going: 1840 }],
      groups: [
        { name: 'Salt Orchard Readers', size: 6120, privacy: 'public', blurb: 'The official reading group. Nora drops in every Friday.', tone: 'berry', title: 'The Salt Orchard' },
        { name: 'Early Readers Circle', size: 250, privacy: 'private', blurb: 'Advance chapters for a small group of readers. Apply to join.', tone: 'slate', title: 'Book three' },
      ] },
    { id: 'tomas', kind: 'author', name: 'Tomás Rivera-Lund', handle: 'tomasrl', place: 'Author of Nine Lighthouses', tone: 'slate', banner: 'slate', followers: 23800,
      bio: 'Novelist and lighthouse obsessive. I answer every reader question on Sundays.',
      shelf: [{ title: 'Nine Lighthouses', author: 'Tomás Rivera-Lund', tone: 'slate', note: 'Newest' }],
      events: [{ id: 'e5', title: 'Writing the sea: a workshop', when: 'Nov 2 · 11:00 am', where: 'Online', going: 312 }],
      groups: [{ name: 'Lighthouse Keepers', size: 3400, privacy: 'public', blurb: 'Readers of Nine Lighthouses. Monthly author AMA.', tone: 'slate', title: 'Nine Lighthouses' }] },
  ],
  pageFeed: [
    { id: 'p1', type: 'event', page: 'fern', time: '1h', text: 'Signed copies of The Overstory arrive Saturday. First come, first served.', eventId: 'e2', likes: 342, comments: 28 },
    { id: 'p2', type: 'post', page: 'nora', time: '4h', text: 'Finished the last edit of book three. Salt Orchard Readers get the first chapter on Friday.', likes: 1284, comments: 212 },
  ],
  lfgOptions: {
    genres: ['Literary', 'Nature', 'Classics', 'Myth', 'Mystery', 'Sci-fi', 'Romance', 'Poetry'],
    pace: ['Casual', 'Steady', 'Devoted'],
    paceHint: { Casual: 'A book when I can', Steady: 'About a book a month', Devoted: 'Two or more a month' },
    size: ['Small', 'Medium', 'Large'],
    sizeHint: { Small: 'Under 10', Medium: '10–50', Large: '50+' },
    vibe: ['Chatty', 'Quiet readers', 'Competitive trivia', 'Meets in person', 'Run by a bookstore', 'Run by an author'],
  },
  match: { id: 'wild', name: 'Wild Margins', size: 9, privacy: 'private', match: 93, streak: 14, rank: 0, unread: 0,
    members: ['Ada Lin', 'June Baptiste', 'Tom Hale', 'Ravi Shah'],
    reasons: ['Nature and literary fiction', 'Steady pace, about a book a month', 'Plays daily trivia most days'],
    read: { title: 'H is for Hawk', author: 'Helen Macdonald', isbn: '9780802124739', tone: 'bark', goal: 'Part 2 by Friday' } },
  requests: [{ name: 'Ada Lin', note: 'Reads mostly nature writing · 41 books' }, { name: 'Ravi Shah', note: 'Friend of Leo · 12 books' }],
});
window.BR_DATA.groups.forEach((g) => { g.privacy = g.id === 'sunday' ? 'private' : 'public'; g.topics = g.id === 'nature' ? ['Nature'] : g.id === 'slow' ? ['Classics'] : ['Literary']; g.trivia = true; });
window.BR_DATA.discover.forEach((g, i) => { g.privacy = i === 0 ? 'public' : i === 1 ? 'private' : 'public'; });

window.BR_DATA.feed.splice(1, 0, { id: 's1', type: 'status', who: 'Ines Park', time: '1h', text: 'Controversial question for a Tuesday.', poll: { options: ['Never read the last page first', 'Always read the last page first', 'Only if I\'m stressed'], votes: [41, 9, 23] }, likes: 18, comments: 31 });
window.BR_DATA.feed.splice(3, 0, { id: 's2', type: 'status', who: 'Leo Brandt', time: '3h', text: 'Rainy Sunday setup. Tea, blanket, and 80 pages to go.', photos: [{ id: 'lp1', tone: 3, label: 'Photo' }, { id: 'lp2', tone: 1, label: 'Photo' }], likes: 44, comments: 6 });
window.BR_DATA.feed.push({ id: 's3', type: 'status', who: 'Maya Okafor', time: 'Yesterday', text: 'The twist in the second half. I need someone to talk to.', spoiler: true, book: { title: 'The Secret History', author: 'Donna Tartt', isbn: '9781400031702', tone: 'bark' }, rating: 5, likes: 27, comments: 14 });

window.BR_DATA.myPosts = [
  { id: 'me1', type: 'status', who: 'Sam Reyes', time: '2d', text: 'Finally started The Overstory. The first chapter is basically a short story about a chestnut tree and I am fully hooked.', book: { title: 'The Overstory', author: 'Richard Powers', isbn: '9780393635522', tone: 'slate' }, likes: 22 },
  { id: 'me2', type: 'status', who: 'Sam Reyes', time: '1w', text: 'Library haul. Three nature books and one very dramatic Victorian novel for balance.', photos: [{ id: 'mp1', tone: 0, label: 'Photo' }, { id: 'mp2', tone: 2, label: 'Photo' }, { id: 'mp3', tone: 4, label: 'Photo' }], likes: 31 },
];
window.BR_DATA.comments = {
  1: [
    { id: 'k1', who: 'Ines Park', text: 'The chapter set in the hospital wrecked me.', time: '1h', likes: 6, order: 3, replies: [{ id: 'k1a', who: 'Maya Okafor', text: 'Same. I had to put it down.', time: '52m', likes: 2, op: true }] },
    { id: 'k2', who: 'Sam Reyes', text: 'Adding this to my list right now.', time: '1h', likes: 3, order: 2, replies: [] },
    { id: 'k3', who: 'Leo Brandt', text: 'Is it worth it if I never played video games?', time: '40m', likes: 1, order: 4, replies: [{ id: 'k3a', who: 'Maya Okafor', text: 'Absolutely. It is really about friendship.', time: '31m', likes: 4, op: true }] },
  ],
  s1: [
    { id: 'k4', who: 'Leo Brandt', text: 'Last page first is chaos and I respect it.', time: '50m', likes: 9, order: 1, replies: [] },
    { id: 'k5', who: 'Maya Okafor', text: 'Only for mysteries, never for literary fiction.', time: '44m', likes: 5, order: 2, replies: [{ id: 'k5a', who: 'Sam Reyes', text: 'This is the correct answer.', time: '40m', likes: 1 }] },
  ],
  2: [{ id: 'k6', who: 'Sam Reyes', text: 'How did you get Smaug that fast?!', time: '2h', likes: 2, order: 1, replies: [{ id: 'k6a', who: 'Ines Park', text: 'Years of training.', time: '2h', likes: 3, op: true }] }],
  s2: [{ id: 'k7', who: 'Ines Park', text: 'That blanket looks elite.', time: '2h', likes: 4, order: 1, replies: [] }],
  4: [{ id: 'k8', who: 'Maya Okafor', text: 'This line lives rent free in my head.', time: '20h', likes: 7, order: 1, replies: [] }, { id: 'k9', who: 'Tom Hale', text: 'Book 3 is where it really gets going.', time: '18h', likes: 2, order: 2, replies: [] }],
  me1: [{ id: 'k10', who: 'Ines Park', text: 'Wait until you meet the Hoels. Enjoy!', time: '1d', likes: 3, order: 1, replies: [{ id: 'k10a', who: 'Sam Reyes', text: 'No spoilers!', time: '1d', likes: 1, op: true }] }],
  me2: [{ id: 'k11', who: 'Maya Okafor', text: 'Which Victorian novel? I need to know.', time: '6d', likes: 2, order: 1, replies: [{ id: 'k11a', who: 'Sam Reyes', text: 'Middlemarch. Wish me luck.', time: '6d', likes: 5, op: true }] }],
  p2: [{ id: 'k12', who: 'Sam Reyes', text: 'Counting down to Friday.', time: '3h', likes: 12, order: 1, replies: [] }],
};
