-- Players table (named players in a game session, not auth users)
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Games table (one game = session until someone exceeds 100 penalty points)
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  is_double boolean not null default false
);

-- Game players — who played in which game and what was their result
create table if not exists public.game_players (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  player_name text not null,
  penalty_points integer not null default 0,
  is_winner boolean not null default false,
  placement integer -- 1 = winner, null = game not yet finished
);

-- Index for leaderboard queries
create index if not exists game_players_game_id_idx on public.game_players(game_id);
create index if not exists game_players_player_name_idx on public.game_players(player_name);
