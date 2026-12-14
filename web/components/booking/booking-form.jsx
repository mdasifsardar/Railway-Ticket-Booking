"use client"

import { useState } from "react"
import { formatTrainDateTime, formatTrainFare } from "@/lib/train-format"
import { authClient } from "@/lib/auth-client"

function createPassengers(quantity) {
  return Array.from({ length: quantity }, () => ({
    name: "",
    age: "",
    nameEdited: false,
  }))
}

export default function BookingForm({ train }) {
  const { data: session } = authClient.useSession()
  const [quantity, setQuantity] = useState(1)
  const [passengers, setPassengers] = useState(createPassengers(1))
  const [message, setMessage] = useState("")
  const accountName = session?.user?.name

  const fare = Number(train.fare)
  const total = fare * quantity
  const maxQuantity = Math.max(1, Number(train.seatsAvailable) || 1)

  function handleQuantityChange(event) {
    const nextQuantity = Number(event.target.value)
    setQuantity(nextQuantity)
    setPassengers((current) => {
      const nextPassengers = current.slice(0, nextQuantity)

      while (nextPassengers.length < nextQuantity) {
        nextPassengers.push({ name: "", age: "", nameEdited: false })
      }

      return nextPassengers
    })
    setMessage("")
  }

  function handlePassengerChange(index, field, value) {
    setPassengers((current) =>
      current.map((passenger, passengerIndex) =>
        passengerIndex === index
          ? {
              ...passenger,
              [field]: value,
              ...(field === "name" ? { nameEdited: true } : {}),
            }
          : passenger
      )
    )
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMessage(
      "Passenger details are ready. Booking submission is not connected yet."
    )
  }

  if (train.seatsAvailable < 1) {
    return (
      <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold text-gray-900">Train sold out</h1>
        <p className="mt-2 text-sm text-gray-600">
          This train no longer has seats available. Search for another train.
        </p>
      </section>
    )
  }

  return (
    <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div>
          <p className="text-sm font-medium text-[#005b39]">
            Passenger details
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
            Who is travelling?
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Add one passenger for each ticket.
          </p>
        </div>

        <div className="mt-6 max-w-xs">
          <label
            htmlFor="quantity"
            className="mb-2 block text-sm font-medium text-gray-800"
          >
            Number of tickets
          </label>
          <select
            id="quantity"
            name="quantity"
            value={quantity}
            onChange={handleQuantityChange}
            className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none focus:border-[#005b39] focus:ring-3 focus:ring-[#005b39]/15"
          >
            {Array.from({ length: maxQuantity }, (_, index) => index + 1).map(
              (count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "ticket" : "tickets"}
                </option>
              )
            )}
          </select>
        </div>

        <div className="mt-7 space-y-5">
          {passengers.map((passenger, index) => (
            <fieldset
              key={index}
              className="grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-[minmax(0,1fr)_8rem]"
            >
              <legend className="mb-4 pr-3 text-sm font-semibold text-gray-900">
                {index === 0 ? "Passenger 1 · You" : `Passenger ${index + 1}`}
              </legend>

              <div>
                <label
                  htmlFor={`passenger-${index}-name`}
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Full name
                </label>
                <input
                  id={`passenger-${index}-name`}
                  name={`passengers[${index}][name]`}
                  type="text"
                  autoComplete="name"
                  value={
                    index === 0 && !passenger.nameEdited
                      ? (accountName ?? "")
                      : passenger.name
                  }
                  onChange={(event) =>
                    handlePassengerChange(index, "name", event.target.value)
                  }
                  maxLength={120}
                  required
                  className="h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[#005b39] focus:ring-3 focus:ring-[#005b39]/15"
                />
              </div>

              <div>
                <label
                  htmlFor={`passenger-${index}-age`}
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Age
                </label>
                <input
                  id={`passenger-${index}-age`}
                  name={`passengers[${index}][age]`}
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="120"
                  step="1"
                  value={passenger.age}
                  onChange={(event) =>
                    handlePassengerChange(index, "age", event.target.value)
                  }
                  required
                  className="h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 outline-none focus:border-[#005b39] focus:ring-3 focus:ring-[#005b39]/15"
                />
              </div>
            </fieldset>
          ))}
        </div>

        <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">
          Tickets are final sale. Cancellation and change-of-mind refunds are
          not available. Seats are allocated after verified payment, so
          availability may change before then.
        </p>

        <button
          type="submit"
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#005b39] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00472d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005b39] sm:w-auto"
        >
          Continue to payment
        </button>

        <p aria-live="polite" className="mt-3 text-sm text-[#005b39]">
          {message}
        </p>
      </form>

      <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-gray-900">Trip summary</h2>
        <p className="mt-4 font-semibold text-gray-900">{train.name}</p>
        <p className="mt-1 text-sm text-gray-600">
          {train.origin} to {train.destination}
        </p>
        <p className="mt-2 text-sm text-gray-600">
          {formatTrainDateTime(train.departureTime, { longDate: true })}
        </p>

        <dl className="mt-5 space-y-3 border-t border-gray-100 pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">Fare per ticket</dt>
            <dd className="font-medium text-gray-900">
              {formatTrainFare(fare)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-600">Tickets</dt>
            <dd className="font-medium text-gray-900">{quantity}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-3 text-base">
            <dt className="font-semibold text-gray-900">Total</dt>
            <dd className="font-semibold text-gray-900">
              {formatTrainFare(total)}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-5 text-gray-500">
          This total is an estimate. The server will calculate the payable
          amount when booking is connected.
        </p>
      </aside>
    </section>
  )
}
