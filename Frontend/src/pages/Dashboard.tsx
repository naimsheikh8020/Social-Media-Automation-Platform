import {
  ActivityIcon,
  CheckCircleIcon,
  ClockIcon,
  SendIcon,
  Share2Icon,
  TrendingUpIcon,
} from "lucide-react";
import {
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import apiClient from "../lib/apiClient";
import {
  getErrorMessage,
  isSubscriptionError,
} from "../lib/getErrorMessage";

/* ----------------------------- Types ----------------------------- */

interface Activity {
  id: string;
  date: string;
  description: string;
  type: string;
  title: string;
  status: string;
}

interface DashboardStats {
  scheduled: number;
  published: number;
  connectedAccounts: number;
}

interface ActivityResponse {
  activities: Activity[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/* ----------------------------- Helpers ----------------------------- */

// Finds the element that actually scrolls (e.g. a layout <main> with
// overflow-y-auto). Returns null when the page itself (viewport) scrolls.
// rootMargin only works against this element, so the observer must use it
// as its root for "load before the bottom" to work.
function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let el = node?.parentElement ?? null;

  while (el) {
    const { overflowY } = getComputedStyle(el);
    const scrollable =
      overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay";

    if (scrollable && el.scrollHeight > el.clientHeight) return el;

    el = el.parentElement;
  }

  return null;
}

/* ----------------------------- Data Hooks ----------------------------- */

// Fetch dashboard statistics separately
function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],

    queryFn: async (): Promise<DashboardStats> => {
      const [postsRes, accountsRes] = await Promise.all([
        apiClient.get("/api/posts"),
        apiClient.get("/api/accounts"),
      ]);

      const posts = postsRes.data?.data?.posts ?? [];
      const accounts = accountsRes.data?.data?.accounts ?? [];

      return {
        scheduled: posts.filter(
          (p: { status: string }) => p.status === "scheduled"
        ).length,

        published: posts.filter(
          (p: { status: string }) => p.status === "published"
        ).length,

        connectedAccounts: accounts.filter(
          (a: { status: string }) => a.status === "connected"
        ).length,
      };
    },
  });
}

// Infinite activity query
function useInfiniteActivities() {
  return useInfiniteQuery({
    queryKey: ["dashboard-activities"],

    initialPageParam: 1,

    queryFn: async ({
      pageParam,
    }): Promise<ActivityResponse> => {
      const response = await apiClient.get("/api/activity", {
        params: {
          page: pageParam,
          limit: 20,
        },
      });

      return response.data.data;
    },

    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined;
    },
  });
}

/* ----------------------------- Loading State ----------------------------- */

function LoadingState() {
  return (
    <div className="space-y-8">
      <div>
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="h-4 w-80 bg-slate-100 rounded mt-2 animate-pulse" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-2xl p-5 h-28 animate-pulse"
          />
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 h-64 animate-pulse" />
    </div>
  );
}

/* ----------------------------- Subscription Required ----------------------------- */

function SubscriptionRequired() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md text-center">
        <div className="size-14 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
          <TrendingUpIcon className="size-7 text-red-500" />
        </div>

        <h2 className="text-xl text-slate-900 mb-2">
          Subscription Required
        </h2>

        <p className="text-sm text-slate-500 mb-6">
          The dashboard is a paid feature. Upgrade your plan to see your
          scheduled posts, connected accounts, and recent activity.
        </p>

        <Link
          to="/pricing"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors"
        >
          View Plans
          <TrendingUpIcon className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

/* ----------------------------- Error State ----------------------------- */

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md text-center">
        <div className="size-14 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
          <ActivityIcon className="size-7 text-red-500" />
        </div>

        <h2 className="text-xl text-slate-900 mb-2">
          Something went wrong
        </h2>

        <p className="text-sm text-slate-500 mb-6">
          {message}
        </p>

        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
  );
}

/* ----------------------------- Dashboard ----------------------------- */

const Dashboard = () => {
  const observerRef = useRef<HTMLDivElement | null>(null);

  // Dashboard statistics
  const {
    data: statsData,
    isLoading: statsLoading,
    isError: statsError,
    error: statsErrorObject,
    refetch: refetchStats,
  } = useDashboardStats();

  // Infinite activities
  const {
    data: activityData,
    isLoading: activitiesLoading,
    isError: activitiesError,
    error: activitiesErrorObject,
    refetch: refetchActivities,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteActivities();

  // Flatten all activity pages (de-duplicated, in case an item shifts
  // between pages while new activity is being created)
  const activities = Array.from(
    new Map(
      (
        activityData?.pages.flatMap((page) => page.activities) ?? []
      ).map((activity) => [`${activity.type}-${activity.id}`, activity])
    ).values()
  );

  const isLoading = statsLoading || activitiesLoading;

  // A failed "load more" must not replace the whole dashboard:
  // only treat activities as an error when nothing has loaded yet.
  const isError = statsError || (activitiesError && !activityData);

  const error = statsErrorObject ?? activitiesErrorObject;

  const refetch = () => {
    refetchStats();
    refetchActivities();
  };

  // Infinite scroll observer
  useEffect(() => {
    const element = observerRef.current;

    if (
      !element ||
      !hasNextPage ||
      isFetchingNextPage ||
      isFetchNextPageError
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      {
        // Observe against the real scroll container so the margin works,
        // and start loading 400px before the user reaches the bottom.
        root: getScrollParent(element),
        rootMargin: "400px 0px",
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  /* --- Loading --- */

  if (isLoading) {
    return <LoadingState />;
  }

  /* --- Subscription gate --- */

  if (isError && isSubscriptionError(error)) {
    return <SubscriptionRequired />;
  }

  /* --- Generic error --- */

  if (isError) {
    return (
      <ErrorState
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    );
  }

  /* --- Data --- */

  const stats = statsData ?? {
    scheduled: 0,
    published: 0,
    connectedAccounts: 0,
  };

  const statCards = [
    {
      label: "Scheduled Posts",
      value: stats.scheduled,
      icon: ClockIcon,
      trend: "Upcoming",
    },
    {
      label: "Published Posts",
      value: stats.published,
      icon: CheckCircleIcon,
      trend: "All Time",
    },
    {
      label: "Connected Accounts",
      value: stats.connectedAccounts,
      icon: Share2Icon,
      trend: "Active",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Bar */}

      <div>
        <h2 className="text-2xl text-slate-900">
          Good Morning!
        </h2>

        <p className="text-slate-500 text-sm mt-0.5">
          Here's what's happening with your social media accounts today.
        </p>
      </div>

      {/* Stat Cards */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white hover:bg-red-50 relative border border-slate-200 rounded-2xl p-5 hover:border-red-200 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="text-3xl font-medium text-slate-800 tabular-nums">
                {card.value}
              </div>

              <div className="text-xs absolute right-4 top-4 text-red-500 flex items-center gap-1">
                <TrendingUpIcon className="size-3" />
                {card.trend}
              </div>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <card.icon className="size-4 text-slate-400" />

              <p className="text-sm text-slate-500">
                {card.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Activity Feed */}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-slate-900">
            Recent Activity
          </h2>

          <span className="text-sm text-slate-500">
            {activities.length} event
            {activities.length === 1 ? "" : "s"}
          </span>
        </div>

        {activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="size-12 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
              <ActivityIcon className="size-6 text-slate-400" />
            </div>

            <p className="text-sm text-slate-600 mb-0.5">
              No activity yet
            </p>

            <p className="text-sm text-slate-400">
              Connect accounts and schedule posts to see events here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {activities.map((activity) => (
              <div
                key={`${activity.type}-${activity.id}`}
                className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="size-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 bg-zinc-100 text-zinc-600">
                  <SendIcon className="size-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                      {activity.title}
                    </span>

                    <span className="text-sm text-slate-400 shrink-0">
                      {new Date(activity.date).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600">
                    {activity.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Infinite Scroll Trigger */}

        <div
          ref={observerRef}
          className="flex justify-center py-6"
        >
          {isFetchingNextPage && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <div className="size-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />

              Loading more activities...
            </div>
          )}

          {isFetchNextPageError && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              Couldn't load more activities.
              <button
                onClick={() => fetchNextPage()}
                className="text-red-500 hover:text-red-600"
              >
                Retry
              </button>
            </div>
          )}

          {!hasNextPage && activities.length > 0 && (
            <p className="text-xs text-slate-400">
              You've reached the end of your activity.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;