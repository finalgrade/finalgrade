import { Page1 } from './page1.jsx'
import { Page2 } from './page2.jsx'
import template from './template.config.js'

export default template.createDocument((props) => (
  <>
    <Page1 {...props} />
    <Page2 {...props} />
  </>
))
