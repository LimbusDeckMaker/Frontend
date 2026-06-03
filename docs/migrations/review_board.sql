-- =============================================================
-- 인격/에고 통합 유저 평가 게시판 (review_board) 마이그레이션
--
-- 기존 identity_board(_like/_report) 를 인격·에고 공용 구조로 통합한다.
--   - 대상 고유 id 는 identity_id 컬럼으로 유지 (인격·에고 공용)
--   - 대상 구분은 target_type ('identity' | 'ego')
--   - 좋아요는 별도 테이블 없이 review_board.like_count 컬럼으로 관리(토글 시 업데이트)
--   - 일반 게시판 'board' 테이블과 이름이 겹치지 않도록 review_board 사용
--
-- ⚠️ 실행 위치 주의 (identity_board.sql 과 동일):
--   이 프로젝트는 Supabase 기본 'postgres' DB 가 아니라 별도의
--   'baslimbus' 데이터베이스를 사용한다. Supabase 대시보드의 SQL Editor 는
--   'postgres' DB 에만 접속하므로 여기서 실행하면
--   "schema baslimbus does not exist" 에러가 난다.
--   => 반드시 앱과 동일한 DATABASE_URL(.../baslimbus) 로 실행할 것.
--      예) node -e "require('dotenv').config({path:'.env.local'});
--                   const {Pool}=require('pg'),fs=require('fs');
--                   const p=new Pool({connectionString:process.env.DATABASE_URL,
--                     ssl:{rejectUnauthorized:false}});
--                   p.query(fs.readFileSync('docs/migrations/review_board.sql','utf8'))
--                    .then(()=>{console.log('done');p.end()})"
--
-- 모든 객체는 baslimbus 스키마로 명시한다 (search_path 비의존).
-- 안전하게 재실행 가능하도록 IF NOT EXISTS / ON CONFLICT DO NOTHING 사용.
-- =============================================================

-- 1) 리뷰 본문 -------------------------------------------------
CREATE TABLE IF NOT EXISTS baslimbus.review_board (
    id           BIGSERIAL    PRIMARY KEY,
    identity_id  BIGINT       NOT NULL,                 -- 대상 고유 id (인격/에고 공용)
    target_type  VARCHAR(16)  NOT NULL,                 -- 'identity' | 'ego'
    discord_id   VARCHAR(32)  NOT NULL,                 -- 작성자 (= "user".discord_id)
    username     VARCHAR(64)  NOT NULL,                 -- 작성 시점 작성자 이름 스냅샷
    avatar_url   TEXT,                                  -- 작성 시점 아바타 URL 스냅샷
    content      VARCHAR(300) NOT NULL,                 -- 본문 (최대 300자)
    like_count   INTEGER      NOT NULL DEFAULT 0,       -- 좋아요 수 (별도 테이블 없이 컬럼으로 관리)
    report_count INTEGER      NOT NULL DEFAULT 0,       -- 누적 신고 수
    is_blinded   BOOLEAN      NOT NULL DEFAULT FALSE,   -- 신고 누적/관리자 처리로 숨김
    created_dt   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_dt   TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT chk_review_board_target_type
        CHECK (target_type IN ('identity', 'ego')),
    CONSTRAINT fk_review_board_user
        FOREIGN KEY (discord_id)
        REFERENCES baslimbus."user"(discord_id)
        ON DELETE CASCADE
);

-- 목록 조회는 항상 (target_type, identity_id) 로 필터 + created_dt 정렬
CREATE INDEX IF NOT EXISTS idx_review_board_target
    ON baslimbus.review_board (target_type, identity_id, created_dt DESC);
CREATE INDEX IF NOT EXISTS idx_review_board_discord
    ON baslimbus.review_board (discord_id);

-- 2) 신고 (유저당 게시글 1회) ---------------------------------
--    board_id 외에 대상(identity_id) 과 target_type 도 보유해
--    리뷰 본문 JOIN 없이 신고 대상을 식별할 수 있게 한다.
CREATE TABLE IF NOT EXISTS baslimbus.review_board_report (
    board_id     BIGINT      NOT NULL,                  -- 신고 대상 리뷰 (review_board.id)
    identity_id  BIGINT      NOT NULL,                  -- 대상 고유 id (인격/에고 공용)
    target_type  VARCHAR(16) NOT NULL,                  -- 'identity' | 'ego'
    discord_id   VARCHAR(32) NOT NULL,                  -- 신고자
    created_dt   TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (board_id, discord_id),                 -- 동일 유저 중복 신고 방지
    CONSTRAINT chk_review_report_target_type
        CHECK (target_type IN ('identity', 'ego')),
    CONSTRAINT fk_review_report_board
        FOREIGN KEY (board_id)   REFERENCES baslimbus.review_board(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_report_user
        FOREIGN KEY (discord_id) REFERENCES baslimbus."user"(discord_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_review_report_target
    ON baslimbus.review_board_report (target_type, identity_id);

-- 3) 기존 identity_board 데이터 이관 (target_type='identity', id 보존) ----
--    id 를 보존해야 신고(board_id) 참조가 그대로 유효하다.
--    좋아요는 기존 identity_board_like 의 COUNT 를 like_count 로 집계 이관.
--    identity_board 가 없으면 건너뛴다(신규 환경 안전).
DO $$
BEGIN
    IF to_regclass('baslimbus.identity_board') IS NOT NULL THEN
        INSERT INTO baslimbus.review_board
            (id, identity_id, target_type, discord_id, username, avatar_url,
             content, like_count, report_count, is_blinded, created_dt, updated_dt)
        SELECT b.id, b.identity_id, 'identity', b.discord_id, b.username, b.avatar_url,
               b.content,
               COALESCE((SELECT COUNT(*) FROM baslimbus.identity_board_like l
                          WHERE l.board_id = b.id), 0),
               b.report_count, b.is_blinded, b.created_dt, b.updated_dt
        FROM baslimbus.identity_board b
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO baslimbus.review_board_report
            (board_id, identity_id, target_type, discord_id, created_dt)
        SELECT r.board_id, b.identity_id, 'identity', r.discord_id, r.created_dt
        FROM baslimbus.identity_board_report r
        JOIN baslimbus.identity_board b ON b.id = r.board_id
        ON CONFLICT (board_id, discord_id) DO NOTHING;
    END IF;
END $$;

-- 4) 시퀀스 보정 — 이관한 최대 id 다음부터 발급되도록 설정 -------------
SELECT setval(
    pg_get_serial_sequence('baslimbus.review_board', 'id'),
    GREATEST((SELECT COALESCE(MAX(id), 0) FROM baslimbus.review_board), 1)
);

-- =============================================================
-- 이관 검증 후(애플리케이션 라우트가 review_board 로 전환되고 정상 동작 확인되면)
-- 아래로 기존 테이블을 정리한다. ※ 즉시 실행 금지 — 롤백 여지를 위해 수동으로.
--   DROP TABLE IF EXISTS baslimbus.identity_board_report;
--   DROP TABLE IF EXISTS baslimbus.identity_board_like;
--   DROP TABLE IF EXISTS baslimbus.identity_board;
-- =============================================================
