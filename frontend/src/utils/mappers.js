export function buildEmployeeDepartmentMap(departments = []) {
  const map = new Map();
  departments.forEach((dept) => {
    const list = dept.employeeList || [];
    list.forEach((emp) => {
      if (emp && emp.id != null) {
        map.set(emp.id, {
          departmentId: dept.departmentId,
          departmentName: dept.departmentName,
        });
      }
    });
  });
  return map;
}

export function enrichEmployees(employees = [], departments = []) {
  const deptMap = buildEmployeeDepartmentMap(departments);
  return employees.map((emp) => {
    const deptInfo = deptMap.get(emp.id);
    const hasProject = Boolean(emp.project && emp.project.projectId != null);
    return {
      ...emp,
      departmentId: deptInfo ? deptInfo.departmentId : null,
      departmentName: deptInfo ? deptInfo.departmentName : "Unassigned",
      projectName: hasProject ? emp.project.projectName : "-",
      projectId: hasProject ? emp.project.projectId : null,
      allocationType: hasProject ? "PROJECT" : "BENCH",
    };
  });
}
