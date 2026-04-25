-- users 테이블: Discord OAuth 유저 정보
create table if not exists public.users (
  id          uuid        primary key default gen_random_uuid(),
  discord_id  text        unique not null,
  username    text        not null,
  avatar      text,
  created_at  timestamptz default now()
);

-- posts 테이블: 인격별 유저 리뷰
-- identity_id: 인격 페이지의 숫자 ID (URL params의 id)
create table if not exists public.posts (
  id          uuid        primary key default gen_random_uuid(),
  identity_id integer     not null,
  title       text        not null,
  content     text        not null,
  author_id   uuid        references public.users(id) on delete set null,
  likes       integer     not null default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create index if not exists posts_identity_id_idx on public.posts(identity_id);

-- updated_at 자동 갱신 트리거
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at
  before update on public.posts
  for each row execute function public.update_updated_at();
