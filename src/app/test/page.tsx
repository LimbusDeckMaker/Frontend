import { Button } from "@/ui/Button/Button";

const ExampleIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export default function ButtonExample() {
  return (
    <div className="flex flex-col items-start gap-8 p-10 text-primary-100 bg-primary-500">
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Size</h2>
        <Button>PC Default</Button>
        <Button size="mb" height="mb">
          MB Default
        </Button>
        <Button className="w-[124px] h-[43px]">Small</Button>
        <Button size="mb" className="w-[105px] h-[35px]">
          Small
        </Button>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Radius</h2>
        <Button radius="5">Radius 5</Button>
        <Button radius="10">Radius 10</Button>
        <Button radius="15">Radius 15</Button>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Icon</h2>
        <Button leftIcon={<ExampleIcon />}>Left Icon</Button>
        <Button rightIcon={<ExampleIcon />}>Right Icon</Button>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">Active State</h2>
        <Button>Press Me</Button>
      </section>
    </div>
  );
}
