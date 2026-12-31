const nameTooLong = 'Use up to 80 characters.'

export const nameErrors = {
  too_long: nameTooLong,
  spaces: 'Use one normal space between words. Double and full-width spaces are not allowed.',
}

export const personNameErrors = {
  missing: 'Enter your name.',
  too_long: nameTooLong,
}

export const codeFormatError =
  'Use lowercase letters, numbers, and single hyphens between them, up to 16 characters.'

export const ownerEmailError = 'Enter an email address, such as owner@example.com.'

export const mailFailedError = 'The email could not be sent, so nothing was changed. Try again.'

export const listChangedError = 'This list has changed. Reload the page and try again.'

export const unexpectedError = {
  tryAgain: 'Something went wrong. Try again.',
  reload: 'Something went wrong. Reload the page and try again.',
}
