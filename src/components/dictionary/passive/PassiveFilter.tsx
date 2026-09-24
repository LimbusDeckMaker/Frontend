"use client";

import FilterButtonGroup from "../FilterButtonGroup";
import FilterSelectGroup from "../FilterSelectGroup";
import FilterEtcButtonGroup from "../FilterEtcButtonGroup";

import sinners from "@/constants/sinners.json";
import resource from "@/constants/resource.json";
import keyword from "@/constants/keyword.json";
import etcKeyword from "@/constants/etcKeyword.json";
import useSelectOptions from "@/hooks/useSelectOptions";
import { usePassiveFilterStore } from "@/zustand/usePassiveFilterStore";

interface Option {
  value: string;
  label: string;
}

const keywordOptionList: Option[] = keyword.map((item) => ({
  value: item.name,
  label: item.name,
}));

const Filter = () => {
  const setOptions = usePassiveFilterStore((state) => state.setOptions);
  const options = usePassiveFilterStore((state) => state.options);

  const {
    selectedOptions: keywordOptions,
    handleSelectChange: handleSelectChangeKeyword,
  } = useSelectOptions();

  const updateOptions = (
    key: keyof typeof options,
    selectedOptions: Option[]
  ) => {
    const newSelectedOptions = selectedOptions.map(
      (option: Option) => option.value
    );
    setOptions({
      ...options,
      [key]: newSelectedOptions,
    });
  };

  return (
    <div className="flex w-full flex-col gap-2 rounded bg-primary-500 p-4">
      <FilterButtonGroup
        title="수감자"
        content={sinners}
        src="/assets/profile/logo/"
        propertyToSaveTo="sinner"
        PageType="Passive"
      />
      <FilterButtonGroup
        title="자원"
        content={resource}
        src="/assets/resource/"
        propertyToSaveTo="resources"
        PageType="Passive"
      />
      <FilterSelectGroup
        title="키워드"
        optionList={keywordOptionList}
        selectedOption={keywordOptions}
        onSelectChange={(selectedOptions: readonly Option[]) => {
          handleSelectChangeKeyword(selectedOptions);
          updateOptions("keyword", [...selectedOptions]);
        }}
        zIndex="z-20"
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
        PageType="Passive"
      />
      <FilterButtonGroup
        title="유형"
        content={[{ name: "보유" }, { name: "공명" }]}
        src=""
        buttonType="largeText"
        propertyToSaveTo="activeConds"
        PageType="Passive"
      />
      <FilterButtonGroup
        title="등급"
        content={[{ name: "1" }, { name: "2" }, { name: "3" }]}
        src="/assets/common/"
        propertyToSaveTo="grade"
        PageType="Passive"
      />
      <FilterEtcButtonGroup
        title="기타"
        content={etcKeyword}
        propertyToSaveTo="etcKeyword"
        PageType="Passive"
      />
    </div>
  );
};

export default Filter;
