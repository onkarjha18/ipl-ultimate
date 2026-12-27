# Intelligent AI Manager Design

Every franchise not currently controlled by a connected human manager is run by a server-side **AI Manager**. AI managers **never** pick randomly — they analyze their squad, budget, remaining auction supply, and match situation.

---

## 1. AI Personality Profiles

Each AI franchise is assigned one of five strategies (configurable or auto-assigned across the AI teams so auctions feel dynamic and varied):

| Personality | Bidding Style | Budget Reserve | Focus |
|---|---|---|---|
| **Aggressive** | Higher max bid multiplier for marquee/star targets | Lower early reserve; pushes rival budgets | Star power, match-winners |
| **Budget-Conscious** | Strict value ceilings; drops out early in bidding wars | High reserve for late/accelerated rounds | Value-for-money depth |
| **Balanced** | Smooth value curve across all roles | Steady proportional reserve | No weak links, strong all-round XI |
| **Bowling-Focused** | Prioritizes elite fast bowlers & mystery/leg spinners | Extra reserve for bowling sets | Wicket-taking & death bowling |
| **Batting-Focused** | Prioritizes explosive openers, finishers & WK-batters | Extra reserve for top/middle order | High total & chasing strength |

---

## 2. The 9-Step AI Auction Bidding Algorithm

Every time a new player lot is active (or a rival raises the bid), the server evaluates each eligible AI team in sequence:

1. **Analyze Current Squad:** Count total players, overseas players, wicketkeepers, specialist batters, fast bowlers, spinners, and all-rounders.
2. **Identify Missing Roles:** Calculate urgency score `role_need` (0.0 to 2.0) — high if below minimum requirement for that role.
3. **Evaluate Available Supply:** Look ahead at how many quality players of the same role remain in upcoming sets. Scarcity increases willingness to bid.
4. **Estimate Fair Market Value:** Compute `base_value` from overall/role ratings, batting/bowling balance, Indian vs overseas scarcity (Indian capped & uncapped stars get an Indian-slot bonus because overseas slots are capped at 8).
5. **Apply Personality Multiplier:** Adjust value using the AI team's personality weights (`aggressive`, `budget_conscious`, etc.).
6. **Check Remaining Budget & Legal Reserve:**
   ```text
   min_slots_left = max(0, min_squad_size - current_squad_size - 1)
   mandatory_reserve = min_slots_left * lowest_base_price_tier
   safe_spendable = remaining_purse - mandatory_reserve
   ```
   *(Also keeps a strategic `pacing_reserve` so the team doesn't spend 90% of its budget in Set 1.)*
7. **Compute Maximum Acceptable Bid (`max_bid`):**
   ```text
   max_bid = min(safe_spendable, estimated_value * role_need_multiplier * scarcity_multiplier)
   ```
8. **Decide Whether to Bid:**
   - First check all server legality rules (overseas limit, squad max, not already highest bidder).
   - If `next_required_bid <= max_bid`, schedule a natural human-like reaction delay (e.g., 1.2s – 3.5s) and submit the bid via the exact same validator humans use.
9. **Know When to Stop:** If `next_required_bid > max_bid`, **pass** cleanly and preserve budget for future targets.

---

## 3. Disconnect & Temporary AI Takeover

When a human manager disconnects mid-auction or mid-tournament:

1. Backend marks `connection_status = 'disconnected'` and starts the configurable reconnection timer (e.g., 60 seconds).
2. If the timer expires (or immediately if host chooses auto-cover during an active auction lot), the server switches that franchise atomically:
   - `room_teams.active_controller = 'ai'`
   - `ai_managers.is_temporary_takeover = true`
3. AI continues bidding/squad/match decisions conservatively (defaults to **Balanced** or host-configured takeover strategy so it doesn't wreck a friend's purse recklessly!).
4. Every action taken during takeover is logged so the returning human sees a clear **"While you were away"** summary.
5. When the human reconnects and confirms reclaim:
   - Server atomically flips `active_controller = 'human'` and `is_temporary_takeover = false`.
   - **Never** are both human and AI permitted to act on the same franchise at the same time.

---

## 4. AI Squad & Playing XI Management

After the auction, AI automatically:
- Picks the best legal Playing XI (max 4 overseas, min 1 WK, balanced batting/bowling depth).
- Picks the best Captain (high overall rating + experience/leadership).
- Assigns a logical batting order (openers, anchor/middle order, finishers, tail).
- Plans bowling phases (powerplay swing/seam, middle-overs spin/control, death-overs yorker specialists).
- Chooses fielding presets based on match situation.

---

## 5. Tactical AI Match Decisions

During simulated or AI-vs-human matches, AI decides bowling changes, aggression level, and fielding presets using:
- Current match situation (defending vs chasing)
- Wickets remaining
- Required Run Rate (RRR) vs Current Run Rate (CRR)
- Batter strengths vs bowler subtype (e.g., spin vs weak spin batter)
- Pitch conditions (pace-friendly, spin-friendly, flat batting track)
- Remaining overs per bowler
