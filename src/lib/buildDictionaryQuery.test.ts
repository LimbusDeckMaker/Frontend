import { describe, expect, it } from "vitest";
import { buildDictionaryQuery } from "./buildDictionaryQuery";

describe("buildDictionaryQuery", () => {
  it("true 불리언은 key=true로 보낸다", () => {
    expect(buildDictionaryQuery({ clashable: true })).toBe("clashable=true");
  });

  it("false 불리언은 보내지 않는다", () => {
    expect(buildDictionaryQuery({ clashable: false, hasSync5: false })).toBe("");
  });

  it("undefined·null·빈 값은 건너뛴다", () => {
    expect(
      buildDictionaryQuery({
        minSeason: undefined,
        maxSeason: null,
        keyword: [],
        name: " ",
      })
    ).toBe("");
  });

  it("숫자 0도 보낸다", () => {
    expect(buildDictionaryQuery({ minSeason: 0 })).toBe("minSeason=0");
  });

  it("배열은 콤마로 잇는다", () => {
    expect(buildDictionaryQuery({ sinner: ["a b", "c"], minSeason: 2 })).toBe(
      "sinner=a%20b,c&minSeason=2"
    );
  });

  it("에고 옵션: resourceBy는 항상, hasSync5·시즌은 값이 있을 때만", () => {
    expect(
      buildDictionaryQuery({
        resources: ["분노"],
        resourceBy: "cost",
        hasSync5: true,
        minSeason: 2,
        maxSeason: undefined,
      })
    ).toBe("resources=%EB%B6%84%EB%85%B8&resourceBy=cost&hasSync5=true&minSeason=2");
  });

  it("에고 합불가: true일 때만 unclashable=true를 보낸다", () => {
    expect(buildDictionaryQuery({ unclashable: true })).toBe("unclashable=true");
    expect(buildDictionaryQuery({ unclashable: false })).toBe("");
  });

  it("인격 기본 옵션: 합가능 미체크·전체 시즌이면 해당 파라미터 없음", () => {
    expect(
      buildDictionaryQuery({
        clashable: false,
        minSeason: undefined,
        maxSeason: undefined,
        minSpeed: 1,
        maxSpeed: 9,
      })
    ).toBe("minSpeed=1&maxSpeed=9");
  });
});

describe("buildDictionaryQuery keyword", () => {
  const getKeywords = (options: Parameters<typeof buildDictionaryQuery>[0]) =>
    new URLSearchParams(buildDictionaryQuery(options)).getAll("keyword");

  it("키워드는 콤마로 잇지 않고 값마다 따로 보낸다", () => {
    expect(buildDictionaryQuery({ keyword: ["a b", "c"], minSeason: 2 })).toBe(
      "keyword=a%20b&keyword=c&minSeason=2"
    );
  });

  it("그 외 효과(etcKeyword)도 keyword로 합쳐 값마다 따로 보낸다", () => {
    expect(
      getKeywords({
        keyword: ["호흡", "출혈"],
        etcKeyword: ["정신력 회복", "코인 재사용/추가"],
      })
    ).toEqual(["호흡", "출혈", "정신력 회복", "코인 재사용/추가"]);
    expect(getKeywords({ keyword: [], etcKeyword: ["공명"] })).toEqual(["공명"]);
  });

  it("콤마·+가 든 키워드도 값 하나로 유지한다", () => {
    expect(
      getKeywords({
        keyword: ["뜻에 따라, 베겠습니다.", "E.G.O 자원 획득량+"],
        etcKeyword: ["공명"],
      })
    ).toEqual(["뜻에 따라, 베겠습니다.", "E.G.O 자원 획득량+", "공명"]);
  });
});

describe("buildDictionaryQuery clashableTypes", () => {
  it("선택한 합가능 유형만 콤마로 보낸다", () => {
    expect(
      buildDictionaryQuery({ clashableTypes: ["counter", "guard"] })
    ).toBe("clashableTypes=counter,guard");
  });

  it("아무것도 선택하지 않으면 파라미터를 생략한다", () => {
    expect(buildDictionaryQuery({ clashableTypes: [] })).toBe("");
  });
});

describe("buildDictionaryQuery passive season", () => {
  it("패시브 시즌: 전체 범위(undefined)면 생략, 부분 범위면 포함 범위로 전송", () => {
    expect(
      buildDictionaryQuery({ minSeason: undefined, maxSeason: undefined })
    ).toBe("");
    expect(buildDictionaryQuery({ minSeason: 2, maxSeason: 3 })).toBe(
      "minSeason=2&maxSeason=3"
    );
    expect(buildDictionaryQuery({ minSeason: 7, maxSeason: undefined })).toBe(
      "minSeason=7"
    );
  });
});
