import { useState } from "react";

export default function MissingChildForm() {
  const [formData, setFormData] = useState({
    childName: "",
    age: "",
    location: "",
    parentName: "",
    parentPhone: "",
    parentId: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(formData);
  };

  return (
    <div className="flex justify-center items-center py-10">
      <div className="glass-card w-full max-w-4xl p-8 rounded-xl">
        <h2 className="text-2xl font-bold mb-6 text-white">
          Report Missing Child
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Child Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <input
              type="text"
              name="childName"
              placeholder="Child Name"
              onChange={handleChange}
              className="input-style"
            />

            <input
              type="number"
              name="age"
              placeholder="Age"
              onChange={handleChange}
              className="input-style"
            />

            <input
              type="text"
              name="location"
              placeholder="Last Seen Location"
              onChange={handleChange}
              className="input-style"
            />
          </div>

          {/* Parent Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <input
              type="text"
              name="parentName"
              placeholder="Parent Name"
              onChange={handleChange}
              className="input-style"
            />

            <input
              type="text"
              name="parentPhone"
              placeholder="Parent Phone"
              onChange={handleChange}
              className="input-style"
            />

            <input
              type="text"
              name="parentId"
              placeholder="Parent ID Number"
              onChange={handleChange}
              className="input-style"
            />
          </div>

          {/* Upload Section */}
          <div className="flex flex-col md:flex-row gap-6">
            <input
              type="file"
              className="file-style"
            />

            <input
              type="file"
              className="file-style"
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-lg transition"
            >
              Submit Report
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
