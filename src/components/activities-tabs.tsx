
"use client";

import { useState } from "react";

type PostedQuest = {
  questId: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  taskTime: string;
  questStatus: string;
  createdAt: number;
};

type Activity = {
  applicationId: string;
  questId: string;
  title: string;
  description: string;
  category: string;
  payment: number;
  location: string;
  taskTime: string;
  applicationStatus: string;
  questStatus: string;
  posterName: string;
  applicationCreatedAt: number;
};

type ActivitiesTabsProps = {
  postedQuests: PostedQuest[];
  activities: Activity[];
};

function getStatusStyle(status: string) {
  switch (status) {
    case "open":
    case "completed":
      return "bg-green-100 text-green-700";
    case "in_progress":
      return "bg-blue-100 text-blue-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "open":
      return "Open";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

export default function ActivitiesTabs({
  postedQuests,
  activities,
}: ActivitiesTabsProps) {
  const [activeTab, setActiveTab] = useState<"posted" | "applications">(
    "posted"
  );

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-gray-100 p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("posted")}
          className={`rounded-xl px-3 py-3 text-sm font-bold transition ${
            activeTab === "posted"
              ? "bg-[#192b20] text-white shadow-sm"
              : "text-gray-500 hover:bg-white hover:text-[#192b20]"
          }`}
        >
          Posted SideQuests ({postedQuests.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("applications")}
          className={`rounded-xl px-3 py-3 text-sm font-bold transition ${
            activeTab === "applications"
              ? "bg-[#192b20] text-white shadow-sm"
              : "text-gray-500 hover:bg-white hover:text-[#192b20]"
          }`}
        >
          Applications ({activities.length})
        </button>
      </div>

      {/* Posted SideQuests tab */}
      {activeTab === "posted" && (
        <section className="space-y-4">
          {postedQuests.length > 0 ? (
            postedQuests.map((quest) => (
              <article
                key={quest.questId}
                className="rounded-2xl border border-gray-200/80 bg-white p-5 transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#f0f5e9] px-3 py-1 text-xs font-bold text-[#648d35]">
                        {quest.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(quest.questStatus)}`}
                      >
                        {getStatusLabel(quest.questStatus)}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold tracking-tight text-[#192b20]">
                      {quest.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                      {quest.description}
                    </p>

                    <p className="mt-2 text-xs font-medium text-[#659b2c]">
                      Deadline: {quest.taskTime}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-xs font-medium text-gray-400">
                      PAYMENT
                    </p>

                    <p className="mt-1 text-2xl font-black text-[#659b2c]">
                      RM{Number(quest.payment).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-500">
                    Location:{" "}
                    <span className="font-bold text-[#192b20]">
                      {quest.location}
                    </span>
                  </p>

                  <a
                    href={`/quests/${quest.questId}`}
                    className="rounded-full bg-[#192b20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#314c38]"
                  >
                    View Quest
                  </a>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
              <h3 className="text-lg font-bold text-gray-800">
                You haven't posted any SideQuests yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Create your first SideQuest and find someone to help!
              </p>

              <a
                href="/post"
                className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
              >
                Post a SideQuest
              </a>
            </div>
          )}
        </section>
      )}

      {/* Applications tab */}
      {activeTab === "applications" && (
        <section className="space-y-4">
          {activities.length > 0 ? (
            activities.map((activity) => {
              const displayStatus =
                activity.applicationStatus === "cancelled"
                  ? "cancelled"
                  : activity.questStatus;

              return (
                <article
                  key={activity.applicationId}
                  className="rounded-2xl border border-gray-200/80 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f0f5e9] px-3 py-1 text-xs font-bold text-[#648d35]">
                          {activity.category}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(displayStatus)}`}
                        >
                          {getStatusLabel(displayStatus)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold tracking-tight text-[#192b20]">
                        {activity.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {activity.description}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-gray-400">
                        PAYMENT
                      </p>

                      <p className="mt-1 text-2xl font-black text-[#659b2c]">
                        RM{Number(activity.payment).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        POSTED BY
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#192b20]">
                        {activity.posterName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        LOCATION
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#192b20]">
                        {activity.location}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        TASK DEADLINE
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#192b20]">
                        {activity.taskTime}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end border-t border-gray-100 pt-4">
                    <a
                      href={`/quests/${activity.questId}`}
                      className="rounded-full bg-[#192b20] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#314c38]"
                    >
                      View Quest
                    </a>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
              <h3 className="text-lg font-bold text-gray-800">
                No applications yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                When you successfully secure a SideQuest, it will appear here.
              </p>

              <a
                href="/"
                className="mt-5 inline-block rounded-full bg-[#c5f36b] px-6 py-3 text-sm font-bold text-[#192b20] transition hover:bg-[#b4e45a]"
              >
                Explore SideQuests
              </a>
            </div>
          )}
        </section>
      )}
    </div>
  );
}