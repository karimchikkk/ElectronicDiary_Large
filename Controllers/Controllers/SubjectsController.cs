using Microsoft.AspNetCore.Mvc;
using SchoolDiary.Data;

namespace SchoolDiary.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SubjectsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SubjectsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("all")]
        public IActionResult GetAll()
        {
            return Ok(_context.Subjects
                .Select(s => new
                {
                    s.Id,
                    s.Name
                })
                .ToList());
        }
    }
}