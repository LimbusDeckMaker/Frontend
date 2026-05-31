-- =============================================================
-- 인격 유저 평가 게시판 (identity_board) 마이그레이션
--
-- ⚠️ 실행 위치 주의:
--   이 프로젝트는 Supabase 기본 'postgres' DB 가 아니라 별도의
--   'baslimbus' 데이터베이스를 사용한다. Supabase 대시보드의 SQL Editor 는
--   'postgres' DB 에만 접속하므로 여기서 실행하면
--   "schema baslimbus does not exist" 에러가 난다.
--   => 반드시 앱과 동일한 DATABASE_URL(.../baslimbus) 로 실행할 것.
--      예) node -e "require('dotenv').config({path:'.env.local'});
--                   const {Pool}=require('pg'),fs=require('fs');
--                   const p=new Pool({connectionString:process.env.DATABASE_URL,
--                     ssl:{rejectUnauthorized:false}});
--                   p.query(fs.readFileSync('docs/migrations/identity_board.sql','utf8'))
--                    .then(()=>{console.log('done');p.end()})"
--      또는) psql "postgresql://...@...pooler.supabase.com:6543/baslimbus"
--
-- 모든 객체는 baslimbus 스키마로 명시한다 (search_path 비의존).
-- =============================================================

-- 안전하게 재실행 가능하도록 IF NOT EXISTS 사용

-- 1) 리뷰 본문 -------------------------------------------------
CREATE TABLE IF NOT EXISTS baslimbus.identity_board (
    id           BIGSERIAL    PRIMARY KEY,
    identity_id  BIGINT       NOT NULL,                 -- 대상 인격 ID
    discord_id   VARCHAR(32)  NOT NULL,                 -- 작성자 (= "user".discord_id)
    username     VARCHAR(64)  NOT NULL,                 -- 작성 시점 작성자 이름 스냅샷
    avatar_url   TEXT,                                  -- 작성 시점 아바타 URL 스냅샷
    content      VARCHAR(300) NOT NULL,                 -- 본문 (최대 300자)
    report_count INTEGER      NOT NULL DEFAULT 0,       -- 누적 신고 수
    is_blinded   BOOLEAN      NOT NULL DEFAULT FALSE,   -- 신고 누적/관리자 처리로 숨김
    created_dt   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_dt   TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT fk_identity_board_user
        FOREIGN KEY (discord_id)
        REFERENCES baslimbus."user"(discord_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_identity_board_identity
    ON baslimbus.identity_board (identity_id, created_dt DESC);
CREATE INDEX IF NOT EXISTS idx_identity_board_discord
    ON baslimbus.identity_board (discord_id);

-- 2) 좋아요 (유저당 1회) --------------------------------------
CREATE TABLE IF NOT EXISTS baslimbus.identity_board_like (
    board_id    BIGINT      NOT NULL,
    discord_id  VARCHAR(32) NOT NULL,
    created_dt  TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (board_id, discord_id),
    CONSTRAINT fk_like_board
        FOREIGN KEY (board_id)   REFERENCES baslimbus.identity_board(id) ON DELETE CASCADE,
    CONSTRAINT fk_like_user
        FOREIGN KEY (discord_id) REFERENCES baslimbus."user"(discord_id) ON DELETE CASCADE
);

-- 3) 신고 (유저당 1회) ----------------------------------------
CREATE TABLE IF NOT EXISTS baslimbus.identity_board_report (
    board_id    BIGINT      NOT NULL,
    discord_id  VARCHAR(32) NOT NULL,                  -- 신고자
    reason      VARCHAR(100),                          -- (선택) 신고 사유
    created_dt  TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (board_id, discord_id),
    CONSTRAINT fk_report_board
        FOREIGN KEY (board_id)   REFERENCES baslimbus.identity_board(id) ON DELETE CASCADE,
    CONSTRAINT fk_report_user
        FOREIGN KEY (discord_id) REFERENCES baslimbus."user"(discord_id) ON DELETE CASCADE
);
