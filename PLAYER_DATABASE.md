# Player Database Specification (Capped & Uncapped)

**IPL Ultimate** is designed around a **real, massive, season-specific database** of Indian and overseas **capped and uncapped** cricketers — never a tiny fictional list.

---

## 1. The Four Mandatory Player Classifications

| Classification | Code | Meaning |
|---|---|---|
| **Indian Capped** | `indian_capped` | Indian cricketer who has played recognised senior international cricket (Test, ODI, or T20I). |
| **Indian Uncapped** | `indian_uncapped` | Eligible Indian domestic cricketer (Ranji Trophy, Vijay Hazare Trophy, Syed Mushtaq Ali Trophy, Duleep Trophy, emerging domestic) who has **not** played senior international cricket (subject to the selected season's official uncapped rule). |
| **Overseas Capped** | `overseas_capped` | Non-Indian cricketer who has represented their senior national team (Australia, England, South Africa, New Zealand, West Indies, Afghanistan, Sri Lanka, Bangladesh, Zimbabwe, Ireland, Netherlands, Scotland, Nepal, USA, UAE, and other ICC member nations). |
| **Overseas Uncapped** | `overseas_uncapped` | Non-Indian domestic/emerging cricketer who has **not** represented their senior national team. Clearly distinguished from Indian uncapped eligibility! |

---

## 2. Database Size Philosophy

- We do **not** artificially cap the database at 100 or 200 players.
- The schema supports **thousands** of players with fast indexed searching and pagination.
- Players are grouped by **`pool_type`**:
  - `official_registered`: Only used when verified against an official IPL season registration list.
  - `custom_expanded`: Additional verified real domestic/international cricketers added by admins/hosts for a bigger auction pool (clearly labelled as expanded/custom — **never** falsely presented as officially registered!).
  - `sample_pool`: Starter dataset shipped with the project for offline/no-API playability (clearly labelled as sample starter data with provenance).

---

## 3. Data Integrity & Provenance Rules

We strictly follow these rules:
1. **Real names only** in the default database — no fictional filler players.
2. **Never fabricate statistics** (runs, wickets, averages, strike rates). Unknown fields remain `NULL` and display as `N/A — unverified`.
3. **Never fabricate auction prices or official registrations.**
4. **Never assume every international player is auction-eligible.**
5. **Never confuse `uncapped` with `unregistered`.**
6. **Every record tracks:** `verification_status` (`verified` | `unverified` | `sample`), `data_source`, and `last_verified_at`.
7. **No paid sports API required:** The game ships playable out-of-the-box with a clearly labelled starter dataset and supports full CSV/JSON bulk imports.

### Approved Reference Sources
- Official IPL website & auction PDFs/lists
- BCCI (domestic & international records)
- ICC player records
- National cricket boards (CA, ECB, CSA, NZC, CWI, ACB, SLC, BCB, etc.)
- Recognised cricket statistics databases

---

## 4. Required Player Fields

Every player profile combines `players` (identity) + `season_players` (season-specific status) + `player_statistics` (historical):

- Player ID (`id`, `external_ref`)
- Full name
- Country & country flag
- Nationality
- Indian / Overseas (`is_indian`)
- Capped / Uncapped (`cap_status`)
- Primary role (`batter`, `bowler`, `all_rounder`, `wicketkeeper`) + bowling subtype (`fast`, `medium`, `spin`, `none`)
- Batting style & Bowling style
- Date of birth *(if verified)*
- International appearances (Test / ODI / T20I)
- Domestic teams & Previous IPL teams
- Previous IPL statistics *(season-separated)*
- Overall, Batting, Bowling, and Fielding game ratings (1–100)
- Base auction price (in Lakhs)
- Auction availability status (`available`, `retained`, `injured`, `unavailable`, `unverified`)
- Player photograph *(only if licensed; otherwise clean jersey-silhouette placeholder)*
- Data source & Last verification date

---

## 5. Advanced Filters (All 17 Required)

1. All players
2. Indian players
3. Overseas players
4. Indian capped
5. Indian uncapped
6. Overseas capped
7. Overseas uncapped
8. Country (multi-select)
9. Batter
10. Bowler
11. All-rounder
12. Wicketkeeper
13. Fast bowler
14. Spin bowler
15. Base price range
16. Player rating range
17. Auction availability status

---

## 6. Season Management

Hosts can choose:
- **2025 Season**
- **2026 Season**
- **2027 Season**
- **Future / Custom Seasons**

Each season keeps its own:
- Registered / custom auction pool
- Retained & released players
- Auction prices & sold history
- Franchise squads
- Player availability

Importing a new season **never overwrites** historical player statistics or past auction outcomes.

---

## 7. Admin Bulk Import System (CSV & JSON)

Starting in **Phase 5**, admins will be able to upload `.csv` or `.json` files using templates in `database/templates/`.

### Import Pipeline Steps
1. **Upload & Parse** (file size limit + safe parser)
2. **Schema Validation** (required fields, valid enums, valid numeric ranges)
3. **Duplicate Detection** (matches on `external_ref`, or fuzzy warning on `full_name + country + date_of_birth`)
4. **Preview Report** (New players, Updates, Duplicates skipped, Validation errors)
5. **Confirm & Commit** (transactional insert; historical stats preserved)

### Example CSV Header Template (Planned for Phase 5)
```csv
external_ref,full_name,country,nationality,is_indian,cap_status,primary_role,bowling_subtype,batting_style,bowling_style,date_of_birth,auction_set,base_price_lakhs,availability_status,pool_type,overall_rating,batting_rating,bowling_rating,fielding_rating,verification_status,data_source,last_verified_at
```

---

## 8. Auction Player Categories (12 Default Sets)

1. Marquee players
2. Capped batters
3. Capped bowlers
4. Capped all-rounders
5. Capped wicketkeepers
6. Uncapped Indian batters
7. Uncapped Indian bowlers
8. Uncapped Indian all-rounders
9. Uncapped Indian wicketkeepers
10. Overseas emerging players
11. Accelerated auction players
12. Unsold players
