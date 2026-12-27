INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (1, 'CSK', 'Chennai Super Kings', '#F9CD05', '#004B8D', 'Chennai', 'Calm leadership, smart spin, and clutch playoff poise.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (2, 'MI', 'Mumbai Indians', '#004BA0', '#D1AB3E', 'Mumbai', 'Power-hitting depth backed by lethal pace bowling.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (3, 'RCB', 'Royal Challengers Bengaluru', '#C8102E', '#111827', 'Bengaluru', 'Fearless strokeplay and relentless high-octane energy.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (4, 'KKR', 'Kolkata Knight Riders', '#3A225D', '#F2C94C', 'Kolkata', 'Mystery spin, explosive all-rounders, and bold matchups.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (5, 'SRH', 'Sunrisers Hyderabad', '#F26522', '#171717', 'Hyderabad', 'Blistering starts and fearless modern T20 tempo.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (6, 'RR', 'Rajasthan Royals', '#EA1A85', '#1B2E6B', 'Jaipur', 'Smart scouting, emerging youth, and tactical balance.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (7, 'DC', 'Delhi Capitals', '#004C93', '#EF1B23', 'New Delhi', 'Sharp Indian core blended with dynamic wicket-takers.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (8, 'PBKS', 'Punjab Kings', '#D71920', '#C0C0C0', 'New Chandigarh', 'Aggressive intent with big-hitting match-winners.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (9, 'GT', 'Gujarat Titans', '#1B2133', '#C7A96B', 'Ahmedabad', 'Disciplined bowling units and composed chase mastery.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO teams (id, code, name, primary_color, secondary_color, home_city, identity_tagline, is_official_asset) VALUES (10, 'LSG', 'Lucknow Super Giants', '#00A9E0', '#F26522', 'Lucknow', 'Adaptable lineups built for big tactical moments.', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO ai_strategies (code, name, description, weights_json) VALUES ('aggressive', 'Aggressive Bidder', 'Higher bid ceiling on star/marquee players.', '{"overallMultiplier":1.2,"paceReserveRatio":0.12}'::jsonb) ON CONFLICT (code) DO NOTHING;
INSERT INTO ai_strategies (code, name, description, weights_json) VALUES ('budget_conscious', 'Budget Tactician', 'Strict value ceilings; reserves money for depth.', '{"overallMultiplier":0.82,"paceReserveRatio":0.35}'::jsonb) ON CONFLICT (code) DO NOTHING;
INSERT INTO ai_strategies (code, name, description, weights_json) VALUES ('balanced', 'Balanced Strategist', 'Smooth value curve across all roles.', '{"overallMultiplier":1.0,"paceReserveRatio":0.22}'::jsonb) ON CONFLICT (code) DO NOTHING;
INSERT INTO ai_strategies (code, name, description, weights_json) VALUES ('bowling_focused', 'Bowling Specialist', 'Prioritizes wicket-takers and death bowlers.', '{"overallMultiplier":0.98,"bowlerBonus":1.24}'::jsonb) ON CONFLICT (code) DO NOTHING;
INSERT INTO ai_strategies (code, name, description, weights_json) VALUES ('batting_focused', 'Batting Specialist', 'Prioritizes explosive top-order and finishers.', '{"overallMultiplier":0.98,"batterBonus":1.24}'::jsonb) ON CONFLICT (code) DO NOTHING;
INSERT INTO auction_seasons (year_label, name, is_official_rules, rules_json) VALUES ('2025', 'IPL 2025 Season (Sample Pool)', false, '{"startingPurseLakhs":12000,"minSquadSize":18,"maxSquadSize":25,"maxOverseasSquad":8,"maxOverseasPlayingXI":4}'::jsonb) ON CONFLICT (year_label) DO NOTHING;
INSERT INTO auction_seasons (year_label, name, is_official_rules, rules_json) VALUES ('2026', 'IPL 2026 Season (Sample Pool)', false, '{"startingPurseLakhs":12000,"minSquadSize":18,"maxSquadSize":25,"maxOverseasSquad":8,"maxOverseasPlayingXI":4}'::jsonb) ON CONFLICT (year_label) DO NOTHING;
INSERT INTO auction_seasons (year_label, name, is_official_rules, rules_json) VALUES ('2027', 'IPL 2027 Season (Custom Pool)', false, '{"startingPurseLakhs":12000,"minSquadSize":18,"maxSquadSize":25,"maxOverseasSquad":8,"maxOverseasPlayingXI":4}'::jsonb) ON CONFLICT (year_label) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-virat-kohli', 'Virat Kohli', 'India', 'India', true, 'batter', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rohit-sharma', 'Rohit Sharma', 'India', 'India', true, 'batter', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-jasprit-bumrah', 'Jasprit Bumrah', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-hardik-pandya', 'Hardik Pandya', 'India', 'India', true, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-suryakumar-yadav', 'Suryakumar Yadav', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rishabh-pant', 'Rishabh Pant', 'India', 'India', true, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-kl-rahul', 'KL Rahul', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shubman-gill', 'Shubman Gill', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ravindra-jadeja', 'Ravindra Jadeja', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mohammed-shami', 'Mohammed Shami', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-arshdeep-singh', 'Arshdeep Singh', 'India', 'India', true, 'bowler', 'fast', 'Left-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shreyas-iyer', 'Shreyas Iyer', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-yashasvi-jaiswal', 'Yashasvi Jaiswal', 'India', 'India', true, 'batter', 'spin', 'Left-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rinku-singh', 'Rinku Singh', 'India', 'India', true, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ruturaj-gaikwad', 'Ruturaj Gaikwad', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-tilak-varma', 'Tilak Varma', 'India', 'India', true, 'batter', 'spin', 'Left-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-abhishek-sharma', 'Abhishek Sharma', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-sai-sudharsan', 'Sai Sudharsan', 'India', 'India', true, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-devdutt-padikkal', 'Devdutt Padikkal', 'India', 'India', true, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-prithvi-shaw', 'Prithvi Shaw', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ajinkya-rahane', 'Ajinkya Rahane', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rajat-patidar', 'Rajat Patidar', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rahul-tripathi', 'Rahul Tripathi', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-nitish-rana', 'Nitish Rana', 'India', 'India', true, 'batter', 'spin', 'Left-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-manish-pandey', 'Manish Pandey', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mayank-agarwal', 'Mayank Agarwal', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-riyan-parag', 'Riyan Parag', 'India', 'India', true, 'all_rounder', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-sarfaraz-khan', 'Sarfaraz Khan', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-sanju-samson', 'Sanju Samson', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ishan-kishan', 'Ishan Kishan', 'India', 'India', true, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-dhruv-jurel', 'Dhruv Jurel', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-jitesh-sharma', 'Jitesh Sharma', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ks-bharat', 'KS Bharat', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-axar-patel', 'Axar Patel', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shivam-dube', 'Shivam Dube', 'India', 'India', true, 'all_rounder', 'medium', 'Left-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-washington-sundar', 'Washington Sundar', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-venkatesh-iyer', 'Venkatesh Iyer', 'India', 'India', true, 'all_rounder', 'medium', 'Left-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-krunal-pandya', 'Krunal Pandya', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shardul-thakur', 'Shardul Thakur', 'India', 'India', true, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-deepak-hooda', 'Deepak Hooda', 'India', 'India', true, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-nitish-kumar-reddy', 'Nitish Kumar Reddy', 'India', 'India', true, 'all_rounder', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mohammed-siraj', 'Mohammed Siraj', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-kuldeep-yadav', 'Kuldeep Yadav', 'India', 'India', true, 'bowler', 'spin', 'Left-hand bat', 'Left-arm wrist-spin', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-yuzvendra-chahal', 'Yuzvendra Chahal', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak googly', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ravi-bishnoi', 'Ravi Bishnoi', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-varun-chakaravarthy', 'Varun Chakaravarthy', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak googly', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-bhuvneshwar-kumar', 'Bhuvneshwar Kumar', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-deepak-chahar', 'Deepak Chahar', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-t-natarajan', 'T Natarajan', 'India', 'India', true, 'bowler', 'fast', 'Left-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-harshal-patel', 'Harshal Patel', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-avesh-khan', 'Avesh Khan', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mukesh-kumar', 'Mukesh Kumar', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-prasidh-krishna', 'Prasidh Krishna', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-khaleel-ahmed', 'Khaleel Ahmed', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mayank-yadav', 'Mayank Yadav', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-harshit-rana', 'Harshit Rana', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-umran-malik', 'Umran Malik', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ravichandran-ashwin', 'Ravichandran Ashwin', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-jaydev-unadkat', 'Jaydev Unadkat', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Left-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-sandeep-sharma', 'Sandeep Sharma', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shashank-singh', 'Shashank Singh', 'India', 'India', true, 'batter', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ashutosh-sharma', 'Ashutosh Sharma', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-nehal-wadhera', 'Nehal Wadhera', 'India', 'India', true, 'batter', 'spin', 'Left-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-angkrish-raghuvanshi', 'Angkrish Raghuvanshi', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-sameer-rizvi', 'Sameer Rizvi', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ayush-badoni', 'Ayush Badoni', 'India', 'India', true, 'batter', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-abhinav-manohar', 'Abhinav Manohar', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-priyansh-arya', 'Priyansh Arya', 'India', 'India', true, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-musheer-khan', 'Musheer Khan', 'India', 'India', true, 'all_rounder', 'spin', 'Right-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-swastik-chikara', 'Swastik Chikara', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-vaibhav-suryavanshi', 'Vaibhav Suryavanshi', 'India', 'India', true, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-abdul-samad', 'Abdul Samad', 'India', 'India', true, 'batter', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shahrukh-khan', 'Shahrukh Khan', 'India', 'India', true, 'batter', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-suyash-prabhudessai', 'Suyash Prabhudessai', 'India', 'India', true, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-yash-dayal', 'Yash Dayal', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mohsin-khan', 'Mohsin Khan', 'India', 'India', true, 'bowler', 'fast', 'Left-hand bat', 'Left-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-vaibhav-arora', 'Vaibhav Arora', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-suyash-sharma', 'Suyash Sharma', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-tushar-deshpande', 'Tushar Deshpande', 'India', 'India', true, 'bowler', 'fast', 'Left-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-akash-madhwal', 'Akash Madhwal', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rasikh-salam', 'Rasikh Salam', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-vyshak-vijaykumar', 'Vyshak Vijaykumar', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-anshul-kamboj', 'Anshul Kamboj', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-digvesh-rathi', 'Digvesh Rathi', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-r-sai-kishore', 'R Sai Kishore', 'India', 'India', true, 'bowler', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-manav-suthar', 'Manav Suthar', 'India', 'India', true, 'bowler', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-mayank-markande', 'Mayank Markande', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-rahul-chahar', 'Rahul Chahar', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shreyas-gopal', 'Shreyas Gopal', 'India', 'India', true, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-vidwath-kaverappa', 'Vidwath Kaverappa', 'India', 'India', true, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-ramandeep-singh', 'Ramandeep Singh', 'India', 'India', true, 'all_rounder', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-naman-dhir', 'Naman Dhir', 'India', 'India', true, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-harpreet-brar', 'Harpreet Brar', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-shahbaz-ahmed', 'Shahbaz Ahmed', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-arshad-khan', 'Arshad Khan', 'India', 'India', true, 'all_rounder', 'fast', 'Left-hand bat', 'Left-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-nishant-sindhu', 'Nishant Sindhu', 'India', 'India', true, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-swapnil-singh', 'Swapnil Singh', 'India', 'India', true, 'all_rounder', 'spin', 'Right-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-tanush-kotian', 'Tanush Kotian', 'India', 'India', true, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-prabhsimran-singh', 'Prabhsimran Singh', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-abishek-porel', 'Abishek Porel', 'India', 'India', true, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-anuj-rawat', 'Anuj Rawat', 'India', 'India', true, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-kumar-kushagra', 'Kumar Kushagra', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-robin-minz', 'Robin Minz', 'India', 'India', true, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IND-urvil-patel', 'Urvil Patel', 'India', 'India', true, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-travis-head', 'Travis Head', 'Australia', 'Australia', false, 'batter', 'spin', 'Left-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-pat-cummins', 'Pat Cummins', 'Australia', 'Australia', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-mitchell-starc', 'Mitchell Starc', 'Australia', 'Australia', false, 'bowler', 'fast', 'Left-hand bat', 'Left-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-glenn-maxwell', 'Glenn Maxwell', 'Australia', 'Australia', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-steve-smith', 'Steve Smith', 'Australia', 'Australia', false, 'batter', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-josh-hazlewood', 'Josh Hazlewood', 'Australia', 'Australia', false, 'bowler', 'fast', 'Left-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-cameron-green', 'Cameron Green', 'Australia', 'Australia', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-marcus-stoinis', 'Marcus Stoinis', 'Australia', 'Australia', false, 'all_rounder', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-josh-inglis', 'Josh Inglis', 'Australia', 'Australia', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-adam-zampa', 'Adam Zampa', 'Australia', 'Australia', false, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-jake-fraser-mcgurk', 'Jake Fraser-McGurk', 'Australia', 'Australia', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-mitchell-marsh', 'Mitchell Marsh', 'Australia', 'Australia', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-tim-david', 'Tim David', 'Australia', 'Australia', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-jos-buttler', 'Jos Buttler', 'England', 'England', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-harry-brook', 'Harry Brook', 'England', 'England', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-ben-stokes', 'Ben Stokes', 'England', 'England', false, 'all_rounder', 'fast', 'Left-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-jofra-archer', 'Jofra Archer', 'England', 'England', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-liam-livingstone', 'Liam Livingstone', 'England', 'England', false, 'all_rounder', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-phil-salt', 'Phil Salt', 'England', 'England', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-sam-curran', 'Sam Curran', 'England', 'England', false, 'all_rounder', 'fast', 'Left-hand bat', 'Left-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-will-jacks', 'Will Jacks', 'England', 'England', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-jonny-bairstow', 'Jonny Bairstow', 'England', 'England', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-moeen-ali', 'Moeen Ali', 'England', 'England', false, 'all_rounder', 'spin', 'Left-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-heinrich-klaasen', 'Heinrich Klaasen', 'South Africa', 'South Africa', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-david-miller', 'David Miller', 'South Africa', 'South Africa', false, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-kagiso-rabada', 'Kagiso Rabada', 'South Africa', 'South Africa', false, 'bowler', 'fast', 'Left-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-anrich-nortje', 'Anrich Nortje', 'South Africa', 'South Africa', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-aiden-markram', 'Aiden Markram', 'South Africa', 'South Africa', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-marco-jansen', 'Marco Jansen', 'South Africa', 'South Africa', false, 'all_rounder', 'fast', 'Right-hand bat', 'Left-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-quinton-de-kock', 'Quinton de Kock', 'South Africa', 'South Africa', false, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-tristan-stubbs', 'Tristan Stubbs', 'South Africa', 'South Africa', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-gerald-coetzee', 'Gerald Coetzee', 'South Africa', 'South Africa', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-keshav-maharaj', 'Keshav Maharaj', 'South Africa', 'South Africa', false, 'bowler', 'spin', 'Right-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-kane-williamson', 'Kane Williamson', 'New Zealand', 'New Zealand', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-trent-boult', 'Trent Boult', 'New Zealand', 'New Zealand', false, 'bowler', 'fast', 'Right-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-devon-conway', 'Devon Conway', 'New Zealand', 'New Zealand', false, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-rachin-ravindra', 'Rachin Ravindra', 'New Zealand', 'New Zealand', false, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-mitchell-santner', 'Mitchell Santner', 'New Zealand', 'New Zealand', false, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-glenn-phillips', 'Glenn Phillips', 'New Zealand', 'New Zealand', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-lockie-ferguson', 'Lockie Ferguson', 'New Zealand', 'New Zealand', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-daryl-mitchell', 'Daryl Mitchell', 'New Zealand', 'New Zealand', false, 'all_rounder', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-nicholas-pooran', 'Nicholas Pooran', 'West Indies', 'West Indies', false, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-andre-russell', 'Andre Russell', 'West Indies', 'West Indies', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-sunil-narine', 'Sunil Narine', 'West Indies', 'West Indies', false, 'all_rounder', 'spin', 'Left-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-shimron-hetmyer', 'Shimron Hetmyer', 'West Indies', 'West Indies', false, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-rovman-powell', 'Rovman Powell', 'West Indies', 'West Indies', false, 'batter', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-romario-shepherd', 'Romario Shepherd', 'West Indies', 'West Indies', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-alzarri-joseph', 'Alzarri Joseph', 'West Indies', 'West Indies', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-sherfane-rutherford', 'Sherfane Rutherford', 'West Indies', 'West Indies', false, 'batter', 'medium', 'Left-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-rashid-khan', 'Rashid Khan', 'Afghanistan', 'Afghanistan', false, 'bowler', 'spin', 'Right-hand bat', 'Legbreak googly', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-rahmanullah-gurbaz', 'Rahmanullah Gurbaz', 'Afghanistan', 'Afghanistan', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-noor-ahmad', 'Noor Ahmad', 'Afghanistan', 'Afghanistan', false, 'bowler', 'spin', 'Right-hand bat', 'Left-arm wrist-spin', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-mohammad-nabi', 'Mohammad Nabi', 'Afghanistan', 'Afghanistan', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-fazalhaq-farooqi', 'Fazalhaq Farooqi', 'Afghanistan', 'Afghanistan', false, 'bowler', 'fast', 'Right-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-azmatullah-omarzai', 'Azmatullah Omarzai', 'Afghanistan', 'Afghanistan', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SLK-matheesha-pathirana', 'Matheesha Pathirana', 'Sri Lanka', 'Sri Lanka', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SLK-wanindu-hasaranga', 'Wanindu Hasaranga', 'Sri Lanka', 'Sri Lanka', false, 'all_rounder', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SLK-maheesh-theekshana', 'Maheesh Theekshana', 'Sri Lanka', 'Sri Lanka', false, 'bowler', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SLK-nuwan-thushara', 'Nuwan Thushara', 'Sri Lanka', 'Sri Lanka', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SLK-kamindu-mendis', 'Kamindu Mendis', 'Sri Lanka', 'Sri Lanka', false, 'all_rounder', 'spin', 'Left-hand bat', 'Ambidextrous spin', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('BAN-mustafizur-rahman', 'Mustafizur Rahman', 'Bangladesh', 'Bangladesh', false, 'bowler', 'fast', 'Left-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('BAN-shakib-al-hasan', 'Shakib Al Hasan', 'Bangladesh', 'Bangladesh', false, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('BAN-taskin-ahmed', 'Taskin Ahmed', 'Bangladesh', 'Bangladesh', false, 'bowler', 'fast', 'Left-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('BAN-litton-das', 'Litton Das', 'Bangladesh', 'Bangladesh', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ZIM-sikandar-raza', 'Sikandar Raza', 'Zimbabwe', 'Zimbabwe', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ZIM-blessing-muzarabani', 'Blessing Muzarabani', 'Zimbabwe', 'Zimbabwe', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IRE-josh-little', 'Josh Little', 'Ireland', 'Ireland', false, 'bowler', 'fast', 'Right-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('IRE-paul-stirling', 'Paul Stirling', 'Ireland', 'Ireland', false, 'batter', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NED-bas-de-leede', 'Bas de Leede', 'Netherlands', 'Netherlands', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NED-logan-van-beek', 'Logan van Beek', 'Netherlands', 'Netherlands', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm medium-fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SCO-brandon-mcmullen', 'Brandon McMullen', 'Scotland', 'Scotland', false, 'all_rounder', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SCO-richie-berrington', 'Richie Berrington', 'Scotland', 'Scotland', false, 'batter', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NEP-sandeep-lamichhane', 'Sandeep Lamichhane', 'Nepal', 'Nepal', false, 'bowler', 'spin', 'Right-hand bat', 'Legbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NEP-dipendra-singh-airee', 'Dipendra Singh Airee', 'Nepal', 'Nepal', false, 'all_rounder', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('USA-saurabh-netravalkar', 'Saurabh Netravalkar', 'United States', 'United States', false, 'bowler', 'fast', 'Right-hand bat', 'Left-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('USA-aaron-jones', 'Aaron Jones', 'United States', 'United States', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('UAE-muhammad-waseem', 'Muhammad Waseem', 'United Arab Emirates', 'United Arab Emirates', false, 'batter', 'medium', 'Right-hand bat', 'Right-arm medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('UAE-aayan-afzal-khan', 'Aayan Afzal Khan', 'United Arab Emirates', 'United Arab Emirates', false, 'all_rounder', 'spin', 'Right-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-kwena-maphaka', 'Kwena Maphaka', 'South Africa', 'South Africa', false, 'bowler', 'fast', 'Left-hand bat', 'Left-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('RSA-lhuan-dre-pretorius', 'Lhuan-dre Pretorius', 'South Africa', 'South Africa', false, 'wicketkeeper', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-cooper-connolly', 'Cooper Connolly', 'Australia', 'Australia', false, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-sam-konstas', 'Sam Konstas', 'Australia', 'Australia', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AUS-callum-vidler', 'Callum Vidler', 'Australia', 'Australia', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-jacob-bethell', 'Jacob Bethell', 'England', 'England', false, 'all_rounder', 'spin', 'Left-hand bat', 'Slow left-arm orthodox', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('ENG-sonny-baker', 'Sonny Baker', 'England', 'England', false, 'bowler', 'fast', 'Right-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-bevon-jacobs', 'Bevon Jacobs', 'New Zealand', 'New Zealand', false, 'batter', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('NZL-nathan-smith', 'Nathan Smith', 'New Zealand', 'New Zealand', false, 'all_rounder', 'fast', 'Right-hand bat', 'Right-arm fast-medium', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-allah-ghazanfar', 'Allah Ghazanfar', 'Afghanistan', 'Afghanistan', false, 'bowler', 'spin', 'Right-hand bat', 'Right-arm offbreak', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('AFG-sediqullah-atal', 'Sediqullah Atal', 'Afghanistan', 'Afghanistan', false, 'batter', 'none', 'Left-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('SLK-eshan-malinga', 'Eshan Malinga', 'Sri Lanka', 'Sri Lanka', false, 'bowler', 'fast', 'Left-hand bat', 'Right-arm fast', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO players (external_ref, full_name, country, nationality, is_indian, primary_role, bowling_subtype, batting_style, bowling_style, date_of_birth, verification_status, data_source)
VALUES ('WIN-jewel-andrew', 'Jewel Andrew', 'West Indies', 'West Indies', false, 'wicketkeeper', 'none', 'Right-hand bat', 'None', NULL, 'sample', 'Starter sample pool (real cricketer names only; stats, caps, DOB, base price & official season availability are unverified until imported from official IPL/BCCI/ICC records)')
ON CONFLICT (external_ref) DO NOTHING;
INSERT INTO season_players (season_id, player_id, pool_type, cap_status, auction_set, base_price_lakhs, availability_status, overall_rating, batting_rating, bowling_rating, fielding_rating, verification_status, data_source)
SELECT s.id, p.id, 'sample_pool', v.cap_status, v.auction_set, NULL, 'unverified', v.ovr, v.bat, v.bowl, v.fld, 'sample', p.data_source
FROM (VALUES
('IND-virat-kohli', 'indian_capped', 'marquee', 94, 96, 30, 92),
  ('IND-rohit-sharma', 'indian_capped', 'marquee', 92, 93, 35, 84),
  ('IND-jasprit-bumrah', 'indian_capped', 'marquee', 96, 28, 98, 80),
  ('IND-hardik-pandya', 'indian_capped', 'marquee', 90, 86, 84, 88),
  ('IND-suryakumar-yadav', 'indian_capped', 'marquee', 93, 95, 22, 85),
  ('IND-rishabh-pant', 'indian_capped', 'marquee', 89, 90, 15, 86),
  ('IND-kl-rahul', 'indian_capped', 'marquee', 88, 89, 15, 84),
  ('IND-shubman-gill', 'indian_capped', 'marquee', 90, 91, 20, 85),
  ('IND-ravindra-jadeja', 'indian_capped', 'marquee', 89, 80, 86, 95),
  ('IND-mohammed-shami', 'indian_capped', 'marquee', 89, 24, 91, 74),
  ('IND-arshdeep-singh', 'indian_capped', 'marquee', 87, 20, 89, 75),
  ('IND-shreyas-iyer', 'indian_capped', 'marquee', 88, 89, 25, 84),
  ('IND-yashasvi-jaiswal', 'indian_capped', 'capped_batters', 89, 90, 30, 85),
  ('IND-rinku-singh', 'indian_capped', 'capped_batters', 85, 87, 25, 86),
  ('IND-ruturaj-gaikwad', 'indian_capped', 'capped_batters', 86, 88, 18, 82),
  ('IND-tilak-varma', 'indian_capped', 'capped_batters', 85, 86, 40, 84),
  ('IND-abhishek-sharma', 'indian_capped', 'capped_all_rounders', 84, 86, 62, 82),
  ('IND-sai-sudharsan', 'indian_capped', 'capped_batters', 84, 85, 22, 80),
  ('IND-devdutt-padikkal', 'indian_capped', 'capped_batters', 78, 80, 15, 76),
  ('IND-prithvi-shaw', 'indian_capped', 'capped_batters', 77, 80, 15, 72),
  ('IND-ajinkya-rahane', 'indian_capped', 'capped_batters', 79, 80, 15, 82),
  ('IND-rajat-patidar', 'indian_capped', 'capped_batters', 83, 85, 18, 80),
  ('IND-rahul-tripathi', 'indian_capped', 'capped_batters', 78, 80, 20, 82),
  ('IND-nitish-rana', 'indian_capped', 'capped_batters', 79, 80, 42, 76),
  ('IND-manish-pandey', 'indian_capped', 'capped_batters', 74, 75, 15, 82),
  ('IND-mayank-agarwal', 'indian_capped', 'capped_batters', 75, 76, 15, 76),
  ('IND-riyan-parag', 'indian_capped', 'capped_all_rounders', 82, 83, 55, 84),
  ('IND-sarfaraz-khan', 'indian_capped', 'capped_batters', 77, 79, 18, 72),
  ('IND-sanju-samson', 'indian_capped', 'capped_wicketkeepers', 87, 88, 15, 84),
  ('IND-ishan-kishan', 'indian_capped', 'capped_wicketkeepers', 84, 85, 15, 82),
  ('IND-dhruv-jurel', 'indian_capped', 'capped_wicketkeepers', 81, 82, 15, 82),
  ('IND-jitesh-sharma', 'indian_capped', 'capped_wicketkeepers', 80, 81, 15, 80),
  ('IND-ks-bharat', 'indian_capped', 'capped_wicketkeepers', 73, 72, 15, 80),
  ('IND-axar-patel', 'indian_capped', 'capped_all_rounders', 87, 78, 86, 86),
  ('IND-shivam-dube', 'indian_capped', 'capped_all_rounders', 83, 86, 56, 76),
  ('IND-washington-sundar', 'indian_capped', 'capped_all_rounders', 82, 74, 81, 80),
  ('IND-venkatesh-iyer', 'indian_capped', 'capped_all_rounders', 82, 83, 55, 80),
  ('IND-krunal-pandya', 'indian_capped', 'capped_all_rounders', 80, 74, 78, 80),
  ('IND-shardul-thakur', 'indian_capped', 'capped_all_rounders', 79, 66, 79, 75),
  ('IND-deepak-hooda', 'indian_capped', 'capped_all_rounders', 75, 76, 48, 78),
  ('IND-nitish-kumar-reddy', 'indian_capped', 'capped_all_rounders', 82, 82, 72, 80),
  ('IND-mohammed-siraj', 'indian_capped', 'capped_bowlers', 85, 22, 87, 76),
  ('IND-kuldeep-yadav', 'indian_capped', 'capped_bowlers', 88, 28, 90, 76),
  ('IND-yuzvendra-chahal', 'indian_capped', 'capped_bowlers', 86, 18, 88, 72),
  ('IND-ravi-bishnoi', 'indian_capped', 'capped_bowlers', 84, 22, 86, 80),
  ('IND-varun-chakaravarthy', 'indian_capped', 'capped_bowlers', 86, 18, 88, 72),
  ('IND-bhuvneshwar-kumar', 'indian_capped', 'capped_bowlers', 83, 40, 84, 78),
  ('IND-deepak-chahar', 'indian_capped', 'capped_bowlers', 81, 44, 82, 75),
  ('IND-t-natarajan', 'indian_capped', 'capped_bowlers', 82, 16, 84, 70),
  ('IND-harshal-patel', 'indian_capped', 'capped_bowlers', 82, 42, 83, 76),
  ('IND-avesh-khan', 'indian_capped', 'capped_bowlers', 80, 20, 82, 72),
  ('IND-mukesh-kumar', 'indian_capped', 'capped_bowlers', 79, 18, 81, 70),
  ('IND-prasidh-krishna', 'indian_capped', 'capped_bowlers', 81, 18, 83, 72),
  ('IND-khaleel-ahmed', 'indian_capped', 'capped_bowlers', 80, 18, 82, 72),
  ('IND-mayank-yadav', 'indian_capped', 'capped_bowlers', 82, 18, 85, 72),
  ('IND-harshit-rana', 'indian_capped', 'capped_bowlers', 81, 32, 83, 75),
  ('IND-umran-malik', 'indian_capped', 'capped_bowlers', 77, 16, 80, 70),
  ('IND-ravichandran-ashwin', 'indian_capped', 'capped_bowlers', 84, 58, 85, 76),
  ('IND-jaydev-unadkat', 'indian_capped', 'capped_bowlers', 76, 32, 77, 74),
  ('IND-sandeep-sharma', 'indian_capped', 'capped_bowlers', 82, 22, 84, 72),
  ('IND-shashank-singh', 'indian_uncapped', 'uncapped_indian_batters', 80, 82, 42, 78),
  ('IND-ashutosh-sharma', 'indian_uncapped', 'uncapped_indian_batters', 78, 80, 20, 76),
  ('IND-nehal-wadhera', 'indian_uncapped', 'uncapped_indian_batters', 77, 79, 32, 78),
  ('IND-angkrish-raghuvanshi', 'indian_uncapped', 'uncapped_indian_batters', 76, 78, 20, 78),
  ('IND-sameer-rizvi', 'indian_uncapped', 'uncapped_indian_batters', 74, 76, 20, 74),
  ('IND-ayush-badoni', 'indian_uncapped', 'uncapped_indian_batters', 78, 79, 35, 80),
  ('IND-abhinav-manohar', 'indian_uncapped', 'uncapped_indian_batters', 75, 77, 18, 76),
  ('IND-priyansh-arya', 'indian_uncapped', 'uncapped_indian_batters', 74, 76, 15, 72),
  ('IND-musheer-khan', 'indian_uncapped', 'uncapped_indian_all_rounders', 73, 74, 62, 74),
  ('IND-swastik-chikara', 'indian_uncapped', 'uncapped_indian_batters', 70, 72, 18, 70),
  ('IND-vaibhav-suryavanshi', 'indian_uncapped', 'uncapped_indian_batters', 71, 74, 15, 70),
  ('IND-abdul-samad', 'indian_uncapped', 'uncapped_indian_batters', 76, 78, 30, 78),
  ('IND-shahrukh-khan', 'indian_uncapped', 'uncapped_indian_batters', 76, 78, 32, 76),
  ('IND-suyash-prabhudessai', 'indian_uncapped', 'uncapped_indian_batters', 72, 73, 25, 76),
  ('IND-yash-dayal', 'indian_uncapped', 'uncapped_indian_bowlers', 78, 18, 80, 72),
  ('IND-mohsin-khan', 'indian_uncapped', 'uncapped_indian_bowlers', 78, 22, 80, 70),
  ('IND-vaibhav-arora', 'indian_uncapped', 'uncapped_indian_bowlers', 77, 20, 79, 72),
  ('IND-suyash-sharma', 'indian_uncapped', 'uncapped_indian_bowlers', 76, 15, 78, 70),
  ('IND-tushar-deshpande', 'indian_uncapped', 'uncapped_indian_bowlers', 78, 20, 80, 72),
  ('IND-akash-madhwal', 'indian_uncapped', 'uncapped_indian_bowlers', 76, 18, 78, 70),
  ('IND-rasikh-salam', 'indian_uncapped', 'uncapped_indian_bowlers', 75, 22, 77, 72),
  ('IND-vyshak-vijaykumar', 'indian_uncapped', 'uncapped_indian_bowlers', 74, 24, 76, 72),
  ('IND-anshul-kamboj', 'indian_uncapped', 'uncapped_indian_bowlers', 75, 32, 77, 72),
  ('IND-digvesh-rathi', 'indian_uncapped', 'uncapped_indian_bowlers', 73, 18, 75, 70),
  ('IND-r-sai-kishore', 'indian_uncapped', 'uncapped_indian_bowlers', 78, 30, 80, 74),
  ('IND-manav-suthar', 'indian_uncapped', 'uncapped_indian_bowlers', 72, 30, 74, 70),
  ('IND-mayank-markande', 'indian_uncapped', 'uncapped_indian_bowlers', 75, 24, 77, 70),
  ('IND-rahul-chahar', 'indian_capped', 'capped_bowlers', 78, 26, 80, 72),
  ('IND-shreyas-gopal', 'indian_uncapped', 'uncapped_indian_bowlers', 73, 40, 74, 72),
  ('IND-vidwath-kaverappa', 'indian_uncapped', 'uncapped_indian_bowlers', 72, 18, 74, 68),
  ('IND-ramandeep-singh', 'indian_uncapped', 'uncapped_indian_all_rounders', 77, 78, 62, 86),
  ('IND-naman-dhir', 'indian_uncapped', 'uncapped_indian_all_rounders', 77, 79, 54, 78),
  ('IND-harpreet-brar', 'indian_uncapped', 'uncapped_indian_all_rounders', 76, 62, 77, 74),
  ('IND-shahbaz-ahmed', 'indian_capped', 'capped_all_rounders', 77, 68, 75, 78),
  ('IND-arshad-khan', 'indian_uncapped', 'uncapped_indian_all_rounders', 73, 62, 74, 72),
  ('IND-nishant-sindhu', 'indian_uncapped', 'uncapped_indian_all_rounders', 71, 66, 66, 74),
  ('IND-swapnil-singh', 'indian_uncapped', 'uncapped_indian_all_rounders', 72, 58, 72, 72),
  ('IND-tanush-kotian', 'indian_uncapped', 'uncapped_indian_all_rounders', 73, 65, 72, 72),
  ('IND-prabhsimran-singh', 'indian_uncapped', 'uncapped_indian_wicketkeepers', 79, 82, 15, 76),
  ('IND-abishek-porel', 'indian_uncapped', 'uncapped_indian_wicketkeepers', 77, 79, 15, 76),
  ('IND-anuj-rawat', 'indian_uncapped', 'uncapped_indian_wicketkeepers', 73, 74, 15, 76),
  ('IND-kumar-kushagra', 'indian_uncapped', 'uncapped_indian_wicketkeepers', 72, 73, 15, 74),
  ('IND-robin-minz', 'indian_uncapped', 'uncapped_indian_wicketkeepers', 70, 72, 15, 70),
  ('IND-urvil-patel', 'indian_uncapped', 'uncapped_indian_wicketkeepers', 72, 74, 15, 72),
  ('AUS-travis-head', 'overseas_capped', 'marquee', 93, 95, 42, 86),
  ('AUS-pat-cummins', 'overseas_capped', 'marquee', 92, 56, 93, 82),
  ('AUS-mitchell-starc', 'overseas_capped', 'marquee', 90, 44, 92, 76),
  ('AUS-glenn-maxwell', 'overseas_capped', 'capped_all_rounders', 87, 86, 74, 92),
  ('AUS-steve-smith', 'overseas_capped', 'capped_batters', 85, 86, 25, 84),
  ('AUS-josh-hazlewood', 'overseas_capped', 'capped_bowlers', 90, 22, 92, 76),
  ('AUS-cameron-green', 'overseas_capped', 'capped_all_rounders', 86, 84, 78, 86),
  ('AUS-marcus-stoinis', 'overseas_capped', 'capped_all_rounders', 85, 85, 74, 82),
  ('AUS-josh-inglis', 'overseas_capped', 'capped_wicketkeepers', 83, 84, 15, 84),
  ('AUS-adam-zampa', 'overseas_capped', 'capped_bowlers', 86, 22, 88, 72),
  ('AUS-jake-fraser-mcgurk', 'overseas_capped', 'capped_batters', 80, 82, 18, 82),
  ('AUS-mitchell-marsh', 'overseas_capped', 'capped_all_rounders', 85, 86, 68, 80),
  ('AUS-tim-david', 'overseas_capped', 'capped_batters', 83, 86, 26, 82),
  ('ENG-jos-buttler', 'overseas_capped', 'marquee', 92, 94, 15, 86),
  ('ENG-harry-brook', 'overseas_capped', 'capped_batters', 87, 89, 20, 82),
  ('ENG-ben-stokes', 'overseas_capped', 'capped_all_rounders', 88, 84, 80, 88),
  ('ENG-jofra-archer', 'overseas_capped', 'capped_bowlers', 89, 36, 91, 80),
  ('ENG-liam-livingstone', 'overseas_capped', 'capped_all_rounders', 84, 84, 68, 84),
  ('ENG-phil-salt', 'overseas_capped', 'capped_wicketkeepers', 87, 89, 15, 80),
  ('ENG-sam-curran', 'overseas_capped', 'capped_all_rounders', 84, 76, 82, 80),
  ('ENG-will-jacks', 'overseas_capped', 'capped_all_rounders', 83, 84, 62, 82),
  ('ENG-jonny-bairstow', 'overseas_capped', 'capped_wicketkeepers', 82, 84, 15, 78),
  ('ENG-moeen-ali', 'overseas_capped', 'capped_all_rounders', 80, 78, 76, 78),
  ('RSA-heinrich-klaasen', 'overseas_capped', 'marquee', 92, 95, 15, 84),
  ('RSA-david-miller', 'overseas_capped', 'capped_batters', 86, 88, 18, 88),
  ('RSA-kagiso-rabada', 'overseas_capped', 'marquee', 90, 34, 92, 80),
  ('RSA-anrich-nortje', 'overseas_capped', 'capped_bowlers', 85, 20, 87, 74),
  ('RSA-aiden-markram', 'overseas_capped', 'capped_all_rounders', 85, 86, 58, 88),
  ('RSA-marco-jansen', 'overseas_capped', 'capped_all_rounders', 84, 68, 85, 78),
  ('RSA-quinton-de-kock', 'overseas_capped', 'capped_wicketkeepers', 86, 87, 15, 82),
  ('RSA-tristan-stubbs', 'overseas_capped', 'capped_wicketkeepers', 86, 88, 35, 85),
  ('RSA-gerald-coetzee', 'overseas_capped', 'capped_bowlers', 82, 34, 84, 76),
  ('RSA-keshav-maharaj', 'overseas_capped', 'capped_bowlers', 81, 44, 83, 74),
  ('NZL-kane-williamson', 'overseas_capped', 'capped_batters', 85, 86, 22, 82),
  ('NZL-trent-boult', 'overseas_capped', 'marquee', 90, 28, 92, 80),
  ('NZL-devon-conway', 'overseas_capped', 'capped_wicketkeepers', 85, 86, 15, 80),
  ('NZL-rachin-ravindra', 'overseas_capped', 'capped_all_rounders', 85, 86, 68, 84),
  ('NZL-mitchell-santner', 'overseas_capped', 'capped_all_rounders', 84, 68, 85, 86),
  ('NZL-glenn-phillips', 'overseas_capped', 'capped_all_rounders', 84, 84, 60, 94),
  ('NZL-lockie-ferguson', 'overseas_capped', 'capped_bowlers', 83, 24, 85, 74),
  ('NZL-daryl-mitchell', 'overseas_capped', 'capped_all_rounders', 82, 84, 52, 80),
  ('WIN-nicholas-pooran', 'overseas_capped', 'marquee', 90, 92, 15, 84),
  ('WIN-andre-russell', 'overseas_capped', 'marquee', 89, 89, 82, 86),
  ('WIN-sunil-narine', 'overseas_capped', 'marquee', 91, 82, 92, 80),
  ('WIN-shimron-hetmyer', 'overseas_capped', 'capped_batters', 82, 84, 15, 82),
  ('WIN-rovman-powell', 'overseas_capped', 'capped_batters', 82, 84, 42, 82),
  ('WIN-romario-shepherd', 'overseas_capped', 'capped_all_rounders', 80, 74, 78, 76),
  ('WIN-alzarri-joseph', 'overseas_capped', 'capped_bowlers', 80, 32, 82, 74),
  ('WIN-sherfane-rutherford', 'overseas_capped', 'capped_batters', 80, 82, 36, 80),
  ('AFG-rashid-khan', 'overseas_capped', 'marquee', 95, 68, 96, 88),
  ('AFG-rahmanullah-gurbaz', 'overseas_capped', 'capped_wicketkeepers', 83, 84, 15, 80),
  ('AFG-noor-ahmad', 'overseas_capped', 'capped_bowlers', 86, 20, 88, 74),
  ('AFG-mohammad-nabi', 'overseas_capped', 'capped_all_rounders', 79, 74, 78, 78),
  ('AFG-fazalhaq-farooqi', 'overseas_capped', 'capped_bowlers', 82, 18, 84, 72),
  ('AFG-azmatullah-omarzai', 'overseas_capped', 'capped_all_rounders', 82, 78, 79, 78),
  ('SLK-matheesha-pathirana', 'overseas_capped', 'capped_bowlers', 87, 16, 89, 74),
  ('SLK-wanindu-hasaranga', 'overseas_capped', 'capped_all_rounders', 85, 66, 87, 82),
  ('SLK-maheesh-theekshana', 'overseas_capped', 'capped_bowlers', 82, 24, 84, 72),
  ('SLK-nuwan-thushara', 'overseas_capped', 'capped_bowlers', 80, 18, 82, 72),
  ('SLK-kamindu-mendis', 'overseas_capped', 'capped_all_rounders', 80, 81, 64, 78),
  ('BAN-mustafizur-rahman', 'overseas_capped', 'capped_bowlers', 83, 18, 85, 72),
  ('BAN-shakib-al-hasan', 'overseas_capped', 'capped_all_rounders', 81, 76, 80, 78),
  ('BAN-taskin-ahmed', 'overseas_capped', 'capped_bowlers', 79, 24, 81, 70),
  ('BAN-litton-das', 'overseas_capped', 'capped_wicketkeepers', 77, 78, 15, 78),
  ('ZIM-sikandar-raza', 'overseas_capped', 'capped_all_rounders', 82, 80, 78, 80),
  ('ZIM-blessing-muzarabani', 'overseas_capped', 'capped_bowlers', 78, 20, 80, 70),
  ('IRE-josh-little', 'overseas_capped', 'capped_bowlers', 78, 22, 80, 74),
  ('IRE-paul-stirling', 'overseas_capped', 'capped_batters', 76, 78, 35, 70),
  ('NED-bas-de-leede', 'overseas_capped', 'capped_all_rounders', 76, 74, 74, 78),
  ('NED-logan-van-beek', 'overseas_capped', 'capped_all_rounders', 74, 60, 76, 74),
  ('SCO-brandon-mcmullen', 'overseas_capped', 'capped_all_rounders', 74, 73, 70, 76),
  ('SCO-richie-berrington', 'overseas_capped', 'capped_batters', 73, 74, 38, 74),
  ('NEP-sandeep-lamichhane', 'overseas_capped', 'capped_bowlers', 78, 24, 80, 72),
  ('NEP-dipendra-singh-airee', 'overseas_capped', 'capped_all_rounders', 74, 74, 62, 82),
  ('USA-saurabh-netravalkar', 'overseas_capped', 'capped_bowlers', 76, 20, 78, 72),
  ('USA-aaron-jones', 'overseas_capped', 'capped_batters', 73, 75, 22, 74),
  ('UAE-muhammad-waseem', 'overseas_capped', 'capped_batters', 74, 76, 30, 74),
  ('UAE-aayan-afzal-khan', 'overseas_capped', 'capped_all_rounders', 71, 60, 72, 72),
  ('RSA-kwena-maphaka', 'overseas_uncapped', 'overseas_emerging', 74, 18, 77, 72),
  ('RSA-lhuan-dre-pretorius', 'overseas_uncapped', 'overseas_emerging', 72, 75, 15, 72),
  ('AUS-cooper-connolly', 'overseas_uncapped', 'overseas_emerging', 74, 74, 64, 76),
  ('AUS-sam-konstas', 'overseas_uncapped', 'overseas_emerging', 73, 75, 15, 74),
  ('AUS-callum-vidler', 'overseas_uncapped', 'overseas_emerging', 70, 18, 73, 70),
  ('ENG-jacob-bethell', 'overseas_uncapped', 'overseas_emerging', 76, 77, 64, 80),
  ('ENG-sonny-baker', 'overseas_uncapped', 'overseas_emerging', 70, 18, 72, 70),
  ('NZL-bevon-jacobs', 'overseas_uncapped', 'overseas_emerging', 72, 74, 20, 74),
  ('NZL-nathan-smith', 'overseas_uncapped', 'overseas_emerging', 73, 66, 75, 74),
  ('AFG-allah-ghazanfar', 'overseas_uncapped', 'overseas_emerging', 76, 20, 79, 72),
  ('AFG-sediqullah-atal', 'overseas_uncapped', 'overseas_emerging', 73, 75, 18, 72),
  ('SLK-eshan-malinga', 'overseas_uncapped', 'overseas_emerging', 72, 18, 75, 70),
  ('WIN-jewel-andrew', 'overseas_uncapped', 'overseas_emerging', 70, 72, 15, 72)
) AS v(external_ref, cap_status, auction_set, ovr, bat, bowl, fld)
JOIN players p ON p.external_ref = v.external_ref
CROSS JOIN auction_seasons s
ON CONFLICT (season_id, player_id) DO NOTHING;
