export const staffTypeDefs = `#graphql
  type Shift {
    id: ID!
    userId: String!
    user: User!
    punchIn: String!
    punchOut: String
    date: String!
    breaks: [Break!]!
    createdAt: String!
  }

  type Break {
    id: ID!
    shiftId: String!
    userId: String!
    user: User!
    startTime: String!
    endTime: String
    isLunch: Boolean!
    createdAt: String!
  }

  type OnDutyEmployee {
    user: User!
    shift: Shift!
  }

  type EmployeeTracker {
    user: User!
    totalHoursWorked: Float!
    totalBreaksTaken: Int!
    shifts: [Shift!]!
  }

  extend type Query {
    onDutyEmployees: [OnDutyEmployee!]!
    myCurrentShift: Shift
    employeeTracker: [EmployeeTracker!]!
  }

  extend type Mutation {
    punchIn: Shift!
    punchOut: Shift!
    startBreak(isLunch: Boolean): Break!
    endBreak: Break!
  }
`;
