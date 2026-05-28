import type { RowData } from '../components/DataTable/DataTable.types'

const firstNames = [
  'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael',
  'Linda', 'David', 'Elizabeth', 'William', 'Barbara', 'Richard', 'Susan',
  'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Christopher', 'Karen',
  'Charles', 'Lisa', 'Daniel', 'Nancy', 'Matthew', 'Betty', 'Anthony',
  'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley', 'Steven', 'Dorothy',
  'Paul', 'Kimberly', 'Andrew', 'Emily', 'Joshua', 'Donna',
]

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
  'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark',
  'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King',
  'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
]

const departments = [
  'Engineering', 'Marketing', 'Sales', 'Support', 'HR',
  'Finance', 'Operations', 'Legal', 'Design', 'Product',
]

const cities = [
  'New York', 'San Francisco', 'Chicago', 'Austin', 'Seattle',
  'Boston', 'Denver', 'Portland', 'Miami', 'Atlanta',
]

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateMockData(count: number): RowData[] {
  const rows: RowData[] = []
  for (let i = 0; i < count; i++) {
    const firstName = pick(firstNames)
    const lastName = pick(lastNames)
    rows.push({
      id: i + 1,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
      department: pick(departments),
      salary: randomInt(45000, 250000),
      startDate: `202${randomInt(0, 5)}-${String(randomInt(1, 12)).padStart(2, '0')}-${String(randomInt(1, 28)).padStart(2, '0')}`,
      rating: parseFloat((Math.random() * 4 + 1).toFixed(1)),
      city: pick(cities),
      yearsOfExperience: randomInt(1, 30),
    })
  }
  return rows
}
