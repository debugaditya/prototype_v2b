# Impact Matrix prototype v2-B: Map + Workspaces

Open `index.html` in a browser. No build step. The fonts load from Google Fonts; without internet the page falls back to system fonts.

Set in the US: a fictional Houston 501(c)(3) with branches along the Gulf Coast, US map, dollars, pounds and miles, US spelling and dates.

## Concept

Two workspaces, switched from the top-left button:

- **Public network**: the map is the home screen. Needs, offers, warehouses and moving shipments sit on it as layers (Needs, Offers, GIK only, Warehouses, Shipments). A panel on the left shows your next steps and everything on the map. On a phone the page opens as a list (next steps, then everything on the map); the Map button at the bottom switches to the full-screen map and back. Clicking any of your pins opens its **story**.
- **Team · private**: replaces the internal matrix. Only people in the organization see it. Channels per branch, a pinned branch board whose tiles follow the selected metric (stock cover, needs met, open needs, people served), and **action cards** inside the chat: approve a branch-to-branch transfer, fill an internal need from stock, or publish it to the public network.

A **story** is one need or offer played as six cards, like stories in a social app: Posted → Matches (swipe to compare) → Shipment → On the way → Received → Receipt. The bar at the top shows progress; arrows (or ← →) step through finished cards; the current card holds the one action. GIK stories end with a tax receipt signed by the giver.

The same five-place dock sits at the bottom on desktop and phone: Map, Match, Post, Warehouse, Team. Inbox, Supplies and Account are in the top bar.

Other ideas from the meeting that are built in:

- **Post** is a step-by-step composer, one question per screen, including "Is this a GIK (gift in kind)?". In the Team workspace the same button posts an internal need.
- **Match** is a deck: one suggestion at a time with its reasons; Accept, Skip, Undo.
- **Inbox** lets you act without leaving it: accept the best match, approve a request, receive a shipment.
- **Warehouse** is a flow board (Incoming → On shelves → Outgoing) with four guided operations: receive goods, pack order, move stock, count stock. The warehouse admin lists, receives and dispatches here.
- **Supplies** is a paid marketplace with a quote list: add several items, request all quotes at once, accept one to start a story.
- **Account**: one plan covers Impact Matrix and Impact Volunteer, paying for another independent organization, and a three-step cancel flow inside the app.

## Click-through

1. **Map**: in "Your next steps", open **Pick a match for oral rehydration salts**.
2. **Story**: Accept a match → pick a carrier → **Book shipment** → **Mark as arrived (demo)** → set the count and condition → **Confirm receipt** → **Giver signs (demo)** → **File and close**. Use the arrows to look back at earlier cards.
3. Click a hollow pin (another organization's item) → **Request to claim** or **Offer to fill**; it opens a new story at the shipment card.
4. **Post** in the dock → answer each question → you land on the new story's Matches card.
5. **Inbox**: **Approve** the rice request, **Receive now** on the tablets.
6. **Warehouse**: **Pack order** (all three checks required) → **Dispatch** in Outgoing.
7. **Match**: Skip, Undo, Accept.
8. **Supplies**: add two items → **Request 2 quotes** → quotes arrive in a few seconds → **Accept**.
9. Switch to **Team · private**: in #new-orleans, **Approve and create packing order**; change the board metric; use **Internal** in the dock, then **Post to public network** on the card.
10. **Account**: **Pay for another organization**, **Cancel subscription** → **Keep my plan**.

Data is fictional and resets on reload. Buttons marked "(demo)" stand in for events from another organization or a carrier.

## Assistant chat

The speech-bubble icon in the top bar opens an assistant chat (a panel on desktop, full screen on a phone). It answers from the prototype's own data and links to the exact page: try "What needs my attention?", "What's in transit?", "Which stock is low?", "How do GIK tax receipts work?" or an item name such as "blankets". The answers are scripted for the demo; there is no AI model behind it yet.

## Files

`index.html`, `styles.css` (light theme; color tokens at the top, using the Impact Matrix orange, teal and navy text), `app.js` (data, pages, actions).
