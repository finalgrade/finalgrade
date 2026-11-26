import { updateSessionPreferences } from '@/api/db/session-preferences.js'
import { useActiveSchoolYear, useCurrentSemester } from '@/api/queries.js'

export const NotCurrentSchoolYearBanner = () => {
  const currentSemester = useCurrentSemester()

  const activeSchoolYear = useActiveSchoolYear()

  if (activeSchoolYear.isLoading) {
    return null
  }

  if (!currentSemester) {
    // If there is no current semester, the user is at least not in the wrong semester, so we don't need to show the banner.
    return null
  }

  if (activeSchoolYear.schoolYearId === currentSemester.schoolYearId) {
    return null
  }

  return (
    <div className="flex w-full items-center justify-between bg-amber-200 p-4 text-amber-950">
      Du siehst dir gerade nicht das aktuelle Schuljahr an.{' '}
      <button
        type="button"
        className="cursor-pointer text-amber-700 underline hover:text-amber-950"
        onClick={() => {
          updateSessionPreferences(() => ({
            activeSchoolYearId: null,
          }))
        }}
      >
        Zum aktuellen Schuljahr wechseln
      </button>
    </div>
  )
}
