"use server"

import { revalidatePath } from "next/cache"
import { createTrain } from "@/lib/trains-api"

export async function saveTrain(train) {
  try {
    const { data } = await createTrain(train)
    revalidatePath("/dashboard/schedules")

    return { ok: true, train: data }
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error ? error.message : "Could not save the train.",
    }
  }
}
