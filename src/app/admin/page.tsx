import { ButtonBar } from "@/components/admin/ButtonBar";
import FilterBar from "@/components/admin/FilterBar";

const AdminPage = () => {
  return (
    <div className="bg-primary-500 w-[1000px] min-h-screen mx-auto p-4 flex flex-col gap-4">
      <FilterBar />

      <ButtonBar />

      {/* Other admin content will go here */}
    </div>
  );
};

export default AdminPage;
