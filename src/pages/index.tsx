import BrainIcon from "../components/BrainIcon";
import SelectDropDown from "../components/SelectDropDown";

export default function Home() {
  return (
    <div>
      <main>
        <div className="h-auto max-w-lg mx-auto py-16">
          <BrainIcon />
          <h1 className="text-2xl font-semibol text-center">
            Welcome to <span className="text-blue-500/100">Brainlife Lite</span>
          </h1>
        </div>
        <div className="container m-auto grid grid-cols-3 grid-rows-1 px-2 gap-2 items-center">
          <div className="col-span-1">
            <SelectDropDown />
          </div>
          {/* create an arrow */}
          <div className="col-span-1 flex justify-center items-center">
            <svg
            className="w-20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M23.0677 11.9929L18.818 7.75739L17.4061 9.17398L19.2415 11.0032L0.932469 11.0012L0.932251 13.0012L19.2369 13.0032L17.4155 14.8308L18.8321 16.2426L23.0677 11.9929Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="col-span-1">
            <SelectDropDown />
          </div>
        </div>
      </main>
    </div>
  );
}
