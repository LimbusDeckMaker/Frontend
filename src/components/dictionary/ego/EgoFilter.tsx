"use client";

import FilterButtonGroup from "../FilterButtonGroup";
import FilterSelectGroup from "../FilterSelectGroup";
import FilterSliderGroup from "../FilterSliderGroup";
import FilterEtcButtonGroup from "../FilterEtcButtonGroup";

import sinners from "@/constants/sinners.json";
import resource from "@/constants/resource.json";

import keyword from "@/constants/keyword.json";

import egoGrade from "@/constants/egoGrade.json";
import egoEtcKeyword from "@/constants/egoEtcKeyword.json";

interface Option {
  value: string;
  label: string;
}

const keywordOptionList: Option[] = keyword.map((item) => ({
  value: item.name,
  label: item.name,
}));

const Filter = () => {
  return (
    <div className="flex w-full flex-col gap-2 rounded bg-primary-500 p-4">
      <FilterButtonGroup
        title="수감자"
        content={sinners}
        src="/assets/profile/logo/"
        propertyToSaveTo="sinner"
        PageType="Ego"
      />
      <FilterButtonGroup
        title="사용 자원"
        content={resource}
        src="/assets/resource/"
        propertyToSaveTo="resources"
        PageType="Ego"
      />
      <FilterSelectGroup
        title="키워드"
        optionList={keywordOptionList}
        propertyToSaveTo="keyword"
        PageType="Ego"
        zIndex="z-20"
      />

      <FilterButtonGroup
        title="유형"
        content={[
          {
            name: "참격",
          },
          {
            name: "관통",
          },
          {
            name: "타격",
          },
        ]}
        src="/assets/attackType/"
        propertyToSaveTo="types"
        PageType="Ego"
      />
      <FilterSliderGroup
        title="가중치"
        name="Weight"
        minValue={1}
        maxValue={7}
        isIdentityPage={false}
      />
      <FilterButtonGroup
        title="시즌"
        content={[
          { name: "1" },
          { name: "2" },
          { name: "3" },
          { name: "4" },
          { name: "5" },
          { name: "6" },
          { name: "7" },
          { name: "8" },
        ]}
        src=""
        buttonType="text"
        propertyToSaveTo="season"
        PageType="Ego"
      />
      <FilterEtcButtonGroup
        title="등급"
        content={egoGrade}
        propertyToSaveTo="grade"
        PageType="Ego"
      />
      <FilterEtcButtonGroup
        title="기타"
        content={egoEtcKeyword}
        propertyToSaveTo="etcKeyword"
        PageType="Ego"
      />
    </div>
  );
};

export default Filter;
