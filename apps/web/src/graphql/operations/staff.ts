import { gql } from "@apollo/client";

export const ON_DUTY_EMPLOYEES = gql`
  query OnDutyEmployees {
    onDutyEmployees {
      user { id name surname role }
      shift { id punchIn breaks { id startTime endTime isLunch } }
    }
  }
`;

export const MY_CURRENT_SHIFT = gql`
  query MyCurrentShift {
    myCurrentShift {
      id punchIn punchOut
      breaks { id startTime endTime isLunch }
    }
  }
`;

export const PUNCH_IN = gql`
  mutation PunchIn { punchIn { id punchIn } }
`;

export const PUNCH_OUT = gql`
  mutation PunchOut { punchOut { id punchIn punchOut } }
`;

export const START_BREAK = gql`
  mutation StartBreak($isLunch: Boolean) { startBreak(isLunch: $isLunch) { id startTime isLunch } }
`;

export const END_BREAK = gql`
  mutation EndBreak { endBreak { id startTime endTime isLunch } }
`;

export const EMPLOYEE_TRACKER = gql`
  query EmployeeTracker {
    employeeTracker {
      user { id name surname role }
      totalHoursWorked
      totalBreaksTaken
      shifts {
        id punchIn punchOut date
        breaks { id startTime endTime isLunch }
      }
    }
  }
`;
