# Game Rules Specification

All rules in **IPL Ultimate** are **configurable** per room/season. Whenever official season-specific rules are verified and imported, they can be selected as a preset. Otherwise, rules are clearly labelled as **Custom Game Rules**.

---

## 1. Franchise Rules (Immutable Core)

- Every room and tournament has **EXACTLY 10 franchises**: `CSK`, `MI`, `RCB`, `KKR`, `SRH`, `RR`, `DC`, `PBKS`, `GT`, `LSG`.
- Human managers: **1 to 10**.
- AI managers: `10 - humanCount` (always 0 to 9).
- No duplicate franchise ownership is allowed.
- Humans may change their franchise selection freely **until** the host locks team selection and starts the auction.
- After lock, team ownership is fixed for that session and unselected franchises are assigned to AI managers.

---

## 2. Configurable Auction Rules

| Rule Parameter | Default (Custom Preset) | Configurable? |
|---|---|---|
| Starting Team Purse | Rs 120 Crore (12,000 Lakhs) | Yes |
| Minimum Squad Size | 18 players | Yes |
| Maximum Squad Size | 25 players | Yes |
| Maximum Overseas Players (Squad) | 8 players | Yes |
| Maximum Overseas Players (Playing XI) | 4 players | Yes |
| Minimum Wicketkeepers | 2 | Yes |
| Minimum Specialist Batters | 4 | Yes |
| Minimum Bowlers | 6 | Yes |
| Minimum All-Rounders | 2 | Yes |
| Bid Countdown Timer | 15 seconds (resets on valid bid, e.g. to 10s) | Yes |
| Unsold Player Re-rounds | Enabled (accelerated / return rounds) | Yes |
| Retention Enabled | Off by default (toggleable per season) | Yes |
| Right to Match (RTM) | Off by default (toggleable per season) | Yes |
| Base Price Tiers | Configurable (e.g., 30L, 40L, 50L, 75L, 100L, 125L, 150L, 200L) | Yes |

> **Labeling Rule:** Default numbers above are clearly marked as **Custom Game Rules** in the UI unless matched to an officially verified season rule preset.

### Bid Increment Ladder (Default Custom Preset)

| Current Bid Range | Minimum Increment |
|---|---|
| Below Rs 1 Cr (100 L) | Rs 5 Lakh (5 L) |
| Rs 1 Cr – Rs 2 Cr | Rs 10 Lakh (10 L) |
| Rs 2 Cr – Rs 5 Cr | Rs 20 Lakh (20 L) |
| Rs 5 Cr and above | Rs 25 Lakh (25 L) |

*Rule ladder is stored in room settings so hosts can modify it.*

### Server-Side Bid Validation Rules
A bid is **rejected** if ANY of these fail:
1. Room is not currently in `BIDDING` phase for that exact `auction_player_id`.
2. Bidding team is already the highest bidder (no bidding against yourself).
3. Bid amount is less than `base_price` (first bid) or `current_bid + required_increment`.
4. Team's remaining purse minus `bid_amount` cannot afford the **minimum remaining squad slots** multiplied by the lowest base price tier (prevents getting stuck with an illegal squad).
5. Team has already reached `max_squad_size`.
6. Player is overseas and team has already reached `max_overseas_squad`.
7. Player is already `sold` or marked `unavailable`.
8. Request did not come from the team's current authorized controller (`human` user ID or server `ai` worker).

---

## 3. Auction Set Order (Default 12 Categories)

Hosts can reorder, skip, or customize sets before starting:

1. Marquee Players
2. Capped Batters
3. Capped Bowlers
4. Capped All-rounders
5. Capped Wicketkeepers
6. Uncapped Indian Batters
7. Uncapped Indian Bowlers
8. Uncapped Indian All-rounders
9. Uncapped Indian Wicketkeepers
10. Overseas Emerging Players (Overseas Uncapped)
11. Accelerated Auction Players
12. Unsold Players (Return Round)

---

## 4. Playing XI & Squad Rules

- **Playing XI Size:** Exactly 11 players from the franchise's squad.
- **Substitutes / Impact Bench:** Configurable (e.g., up to 5 named substitutes).
- **Overseas Limit in XI:** Configurable (default max 4).
- **Wicketkeeper:** At least 1 designated wicketkeeper.
- **Captain:** Exactly 1 designated captain.
- **Batting Order:** Positions 1 through 11 (unique, no duplicates).
- **Bowling Rotation:** Assigned bowling overs strategy (Powerplay, Middle, Death), respecting max overs per bowler (default 4 overs in a 20-over T20 match).
- **Fielding Strategy:** Preset options (Aggressive, Balanced, Defensive, Death-overs ring).

---

## 5. Tournament Rules (Configurable)

- **Format:** Default 10-team league (single or double round-robin, or IPL-style two-group 14-match league — host chooses).
- **Points:** Win = `2`, Loss = `0`, Tie/No Result = `1` (configurable).
- **Net Run Rate (NRR):**
  $$\text{NRR} = \frac{\text{Total Runs Scored}}{\text{Total Overs Faced}} - \frac{\text{Total Runs Conceded}}{\text{Total Overs Bowled}}$$
  *(All-out innings count the full allotted overs in the denominator, matching standard cricket rules.)*
- **Playoffs (Top 4):**
  - **Qualifier 1:** Rank 1 vs Rank 2 (Winner -> Final; Loser -> Qualifier 2)
  - **Eliminator:** Rank 3 vs Rank 4 (Winner -> Qualifier 2; Loser -> Eliminated)
  - **Qualifier 2:** Loser Q1 vs Winner Eliminator (Winner -> Final)
  - **Final:** Winner Q1 vs Winner Q2 (Winner -> **Tournament Champion**)
- **Season Awards:**
  - **Orange Cap:** Most runs scored in the tournament.
  - **Purple Cap:** Most wickets taken in the tournament.
  - **Most Valuable Player (MVP):** Configurable points formula based on runs, boundaries, strike rate, wickets, economy, dot balls, and catches.

---

## 6. Cricket Match Rules (Engine)

- **Default Match Formats:** 1-over prototype, 5-over quick match, 20-over full T20 (configurable).
- **Legal Deliveries:** 6 legal deliveries = 1 over.
- **Extras:**
  - **Wide (+1 run):** Not a legal ball; bowler must re-bowl. Runs taken off wide count as extra wides.
  - **No-ball (+1 run):** Not a legal ball; next delivery is a Free Hit (optional toggle, default on for T20). Only run-out (and standard no-ball dismissals) can dismiss a batter on a no-ball / free hit.
  - **Bye / Leg-bye:** Legal ball; runs go to team extras, not batter's score.
- **Wickets Supported:** Bowled, Caught, LBW, Run-out, Stumped, Hit Wicket.
- **End of Innings:** All 10 wickets fall OR allotted overs finish OR chasing team surpasses target.
- **Result Types:** Win by runs, Win by wickets, Tie (optional Super Over), No Result.
