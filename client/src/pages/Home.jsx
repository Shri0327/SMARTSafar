import Navbar from "../components/NavBar";

export default function Home() {
  return (
    <>
      <Navbar />
      <div className="p-8">
        <h2 className="text-2xl font-bold">
          Welcome to SMARTSafar
        </h2>
        <p className="mt-2 text-gray-600">
          Use the navigation bar to explore features.
        </p>
      </div>
    </>
  );
}
