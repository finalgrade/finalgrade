import { createFormHook } from '@tanstack/react-form'
import { CountrySelectAppField } from './app-fields/country-select.jsx'
import { DatePickerAppField } from './app-fields/date-picker.jsx'
import { DelimiterInputAppField } from './app-fields/delimiter.js'
import { DocumentCommentAppField } from './app-fields/document-comment.jsx'
import { FontSelectAppField } from './app-fields/font-select.jsx'
import {
  MultiGradeLevelAppField,
  SingleGradeLevelAppField,
} from './app-fields/gradelevels.js'
import { MultiSelectAppField } from './app-fields/multi-select.jsx'
import { NumberAppField } from './app-fields/number.js'
import { PasswordAppField } from './app-fields/password.jsx'
import { SelectAppField } from './app-fields/select.js'
import { SwitchAppField } from './app-fields/switch.js'
import { TeacherSelectAppField } from './app-fields/teacher-select.js'
import { TemplateStylePresetSelectAppField } from './app-fields/template-style-select.jsx'
import { TextAppField } from './app-fields/text.js'
import { TextDialogAppField } from './app-fields/text-dialog.js'
import { TextTemplateSelectorAppField } from './app-fields/text-template.js'
import { TextAreaAppField } from './app-fields/textarea.js'
import { ToggleGroupAppField } from './app-fields/togglegroup.jsx'
import { UserSelectAppField } from './app-fields/user-select.js'
import { fieldContext, formContext } from './context.js'
import { SubmitButton } from './submit.js'

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldComponents: {
    CountrySelect: CountrySelectAppField,
    DatePicker: DatePickerAppField,
    DelimiterInput: DelimiterInputAppField,
    DocumentComment: DocumentCommentAppField,
    FontSelect: FontSelectAppField,
    MultipleGradeLevel: MultiGradeLevelAppField,
    MultiSelect: MultiSelectAppField,
    Number: NumberAppField,
    PasswordInput: PasswordAppField,
    Select: SelectAppField,
    SingleGradeLevel: SingleGradeLevelAppField,
    Switch: SwitchAppField,
    TeacherSelect: TeacherSelectAppField,
    TemplateStylePresetSelect: TemplateStylePresetSelectAppField,
    TextArea: TextAreaAppField,
    TextDialog: TextDialogAppField,
    TextInput: TextAppField,
    TextTemplateSelector: TextTemplateSelectorAppField,
    ToggleGroup: ToggleGroupAppField,
    UserSelect: UserSelectAppField,
  },
  fieldContext,
  formComponents: {
    SubmitButton,
  },
  formContext,
})
