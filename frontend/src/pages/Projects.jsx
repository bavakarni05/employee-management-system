import { projects } from "../data/sampleData";

function Projects() {
  return (
    <div className="page-content">
      <div className="page-toolbar">
        <div>
          <h2>Project Management</h2>
          <p>View the projects handled by your organization.</p>
        </div>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <div className="panel project-card" key={project.id}>
            <div className="project-icon">▣</div>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <span className="status approved">{project.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Projects;