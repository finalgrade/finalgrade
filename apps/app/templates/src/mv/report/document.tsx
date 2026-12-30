import { Sek01Page1 } from '../sek-0-1/page1.jsx'
import { Sek01Page2 } from '../sek-0-1/page2.jsx'
import { AbiturPage1 } from '../sek2/graduation-pages/page1.jsx'
import { AbiturPage2 } from '../sek2/graduation-pages/page2.jsx'
import { AbiturPage3 } from '../sek2/graduation-pages/page3.jsx'
import { StudyBookPage1 } from '../sek2/studybook-pages/page1.jsx'
import { StudyBookPage2 } from '../sek2/studybook-pages/page2.jsx'
import template from './template.config.js'

export default template.createDocument((props) => {
  const { activeSemester } = props

  const gradeLevel = activeSemester.classGroup?.gradeLevel ?? 0
  const documentType = activeSemester.semesterOptions.documentType

  if (gradeLevel === 12 && documentType === 'graduation') {
    return (
      <>
        <AbiturPage1 {...props} />
        <AbiturPage2 {...props} />
        <AbiturPage3 {...props} />
      </>
    )
  }

  if (gradeLevel >= 11) {
    return (
      <>
        <StudyBookPage1 {...props} />
        <StudyBookPage2 {...props} />
      </>
    )
  }

  // For grade levels below 11, render the Sek-0-1 pages
  return (
    <>
      <Sek01Page1 {...props} />
      <Sek01Page2 {...props} />
    </>
  )
})
