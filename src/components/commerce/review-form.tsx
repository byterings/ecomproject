"use client";

import { useState } from "react";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";

type ReviewRecord = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
};

export function ReviewForm({
  eligibleOrderId,
  isAuthenticated,
  onCreated,
  productId,
}: {
  eligibleOrderId: string | null;
  isAuthenticated: boolean;
  onCreated: (review: ReviewRecord) => void;
  productId: string;
}) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) {
    return <p className="text-sm text-foreground/72">Sign in to leave a review after purchase.</p>;
  }

  if (!eligibleOrderId) {
    return <p className="text-sm text-foreground/72">Reviews are available for verified purchasers only.</p>;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!rating) {
      setError("Please choose a rating.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/products/id/${productId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rating,
          title,
          body,
          orderId: eligibleOrderId,
        }),
      });

      const data = (await response.json()) as { error?: string; review?: ReviewRecord };

      if (!response.ok || !data.review) {
        setError(data.error || "Unable to submit review.");
        return;
      }

      onCreated({
        ...data.review,
        createdAt: new Date().toISOString(),
        user: data.review.user ?? {
          id: "",
          name: "You",
          image: null,
        },
      });
      setSuccess("Review submitted for moderation.");
      setRating(0);
      setTitle("");
      setBody("");
    } catch {
      setError("Unable to submit review right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4 rounded-2xl border bg-card p-5" onSubmit={handleSubmit}>
      <div>
        <p className="text-sm font-medium text-foreground">Leave a review</p>
        <div className="mt-3 flex items-center gap-2 text-amber-500">
          {Array.from({ length: 5 }).map((_, index) => {
            const value = index + 1;

            return (
              <button className="inline-flex" key={value} onClick={() => setRating(value)} type="button">
                <Star className={`size-5 ${value <= rating ? "fill-current" : ""}`} />
              </button>
            );
          })}
        </div>
      </div>
      <input className="h-10 w-full rounded-lg border bg-background px-3 text-sm" onChange={(event) => setTitle(event.target.value)} placeholder="Title" value={title} />
      <textarea className="min-h-28 w-full rounded-lg border bg-background px-3 py-2 text-sm" onChange={(event) => setBody(event.target.value)} placeholder="Share your experience" value={body} />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {success ? <p className="text-sm text-green-700">{success}</p> : null}
      <Button disabled={loading} type="submit">
        {loading ? "Submitting..." : "Submit Review"}
      </Button>
    </form>
  );
}
