// src/pages/Billing.tsx (full file)
import { CheckIcon, CreditCardIcon, CircleCheckBigIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../lib/getErrorMessage";
import { usePlans, useCheckout } from "../features/billing/hooks";

export default function Billing() {
  const { data: plans = [], isLoading, isError, error, refetch } = usePlans();
  const checkout = useCheckout();

  const popularId = "pro";

  return (
    <section className="py-10">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 text-red-500 text-xs mb-4">
            <CircleCheckBigIcon size={14} />
            BILLING
          </div>

          <h1 className="text-3xl font-semibold">Choose your plan</h1>

          <p className="text-sm text-gray-500 mt-3">
            Upgrade or downgrade anytime. All plans include core features.
          </p>
        </div>

        {/* Checkout error banner */}
        {checkout.isError && (
          <div className="max-w-md mx-auto mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm text-center">
            {getErrorMessage(checkout.error)}
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="grid md:grid-cols-3 gap-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 bg-white rounded-2xl border animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error fetching plans */}
        {isError && (
          <div className="text-center p-6 bg-white rounded-2xl max-w-md mx-auto">
            <CreditCardIcon className="mx-auto text-red-500 mb-3" />
            <p className="text-sm text-gray-600 mb-4">
              {getErrorMessage(error)}
            </p>
            <button
              onClick={() => refetch()}
              className="bg-red-500 text-white px-5 py-2 rounded-full hover:bg-red-600 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && plans.length === 0 && (
          <div className="text-center p-6 bg-white rounded-2xl max-w-md mx-auto">
            <CreditCardIcon className="mx-auto text-slate-400 mb-3" />
            <p className="text-sm text-gray-600">
              No plans available right now.
            </p>
          </div>
        )}

        {/* Plans */}
        {!isLoading && !isError && plans.length > 0 && (
          <div className="grid md:grid-cols-3 gap-5">
            {plans.map((plan) => {
              const popular = plan.id === popularId;

              const price =
                plan.price === 0
                  ? "Free"
                  : `$${(plan.price / 100).toFixed(
                      plan.price % 100 === 0 ? 0 : 2
                    )}`;

              const features = [
                `${plan.limits.connectedAccounts} connected accounts`,
                `${plan.limits.postsPerMonth.toLocaleString()} scheduled posts/month`,
                `${plan.limits.aiGenerationsPerMonth.toLocaleString()} AI generations/month`,
                "Access to all core features",
              ];

              return (
                <div
                  key={plan.id}
                  className={`relative p-7 rounded-2xl border flex flex-col gap-6 ${
                    popular
                      ? "bg-red-500 text-white border-red-400 shadow-2xl shadow-red-100"
                      : "bg-white text-slate-900 border-slate-200"
                  }`}
                >
                  {popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-4 py-1.5 rounded-full whitespace-nowrap">
                      Most Popular
                    </span>
                  )}

                  <div>
                    <h2
                      className={`font-semibold ${
                        popular ? "text-red-100" : "text-red-500"
                      }`}
                    >
                      {plan.name}
                    </h2>

                    <div className="flex items-end gap-1 mt-2">
                      <span className="text-4xl font-bold">{price}</span>

                      {plan.price !== 0 && (
                        <span
                          className={`text-sm mb-1.5 ${
                            popular ? "text-red-200" : "text-slate-400"
                          }`}
                        >
                          /month
                        </span>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-center gap-2.5 text-sm ${
                          popular ? "text-red-50" : "text-slate-600"
                        }`}
                      >
                        <div
                          className={`size-4 rounded-full flex items-center justify-center shrink-0 ${
                            popular ? "bg-red-400" : "bg-red-50"
                          }`}
                        >
                          <CheckIcon
                            className={`w-2.5 h-2.5 ${
                              popular ? "text-white" : "text-red-500"
                            }`}
                          />
                        </div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => checkout.mutate(plan.id)}
                    disabled={checkout.isPending}
                    className={`mt-auto py-3 rounded-full font-semibold text-sm transition-colors ${
                      popular
                        ? "bg-white text-red-500 hover:bg-red-50"
                        : "bg-red-500 text-white hover:bg-red-600"
                    } disabled:opacity-60 disabled:cursor-not-allowed`}
                  >
                    {checkout.isPending && checkout.variables === plan.id
                      ? "Redirecting..."
                      : `${popular && plan.price > 0 ? "Upgrade to " : "Choose "}${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-center text-sm text-gray-500 mt-10">
          Questions about billing?{" "}
          <Link to="/" className="text-red-500 hover:text-red-600">
            See full comparison
          </Link>
        </p>
      </div>
    </section>
  );
}