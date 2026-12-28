# Reading list

People lose track of articles they mean to read. This gives each signed-in person a private list of links they can mark as read.

**What changes.** A small module, `reading-list.js`, with three functions: `add(list, url)`, `markRead(list, url)` and `unread(list)`. Each takes a list and returns a new one, except `unread`, which returns the links not read yet, oldest first.

**Out of scope.** Sharing, recommendations, fetching pages, storage and sign-in. Lists are private.

**Rules.**
- Adding a link that is already there changes nothing.
- Two links are the same if they differ only by a trailing slash.
- Marking a link that isn't in the list is an error that names the link.

**Risk.** Treating links as the same too eagerly would hide an article, so only the trailing slash is ignored.

**Done** means someone can add links, mark one as read, and see only the others.

**Checks.** Automated tests for each rule above, run with `npm test`.
