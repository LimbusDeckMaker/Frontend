import { Button } from "@/ui/Button/Button";
import { FaCheckCircle, FaRegCircle } from "react-icons/fa";

export default function ButtonExample() {
  return (
    <div className="flex flex-col items-start gap-8 p-10 text-primary-100 bg-primary-500">
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Size</h2>
        <Button>PC Large (Default)</Button>
        <Button size="pc-small">PC Small</Button>
        <Button size="pc-tiny">PC Tiny</Button>
        <Button size="pc-sq-medium">PC Sq Medium</Button>
        <Button size="pc-sq-tiny">PC Sq Tiny</Button>
        <Button size="mb-large">MB Large</Button>
        <Button size="mb-small">MB Small</Button>
        <Button size="mb-tiny">MB Tiny</Button>
        <Button size="mb-sq-medium">MB Sq Medium</Button>
        <Button size="mb-sq-tiny">MB Sq Tiny</Button>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Radius</h2>
        <Button radius="5">Radius 5</Button>
        <Button radius="10">Radius 10</Button>
        <Button radius="15">Radius 15</Button>
        <Button radius="full" size="mb-sq-tiny" leftIcon={<FaCheckCircle />} />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Color Variation</h2>
        <Button colorVariation="default">Default</Button>
        <Button colorVariation="color-1">Color 1</Button>
        <Button colorVariation="color-2">Color 2</Button>
        <Button colorVariation="color-3">Color 3</Button>
        <Button colorVariation="color-4">Color 4</Button>
        <Button colorVariation="color-4.5">Color 4.5</Button>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Icon</h2>
        <Button leftIcon={<FaCheckCircle />}>Left Icon</Button>
        <Button rightIcon={<FaRegCircle />}>Right Icon</Button>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Active State</h2>
        <Button>Press Me</Button>
      </section>
    </div>
  );
}
