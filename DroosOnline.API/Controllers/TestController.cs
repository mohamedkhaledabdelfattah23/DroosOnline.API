using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DroosOnline.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TestController : ControllerBase
    {
        [HttpGet("public")]
        public IActionResult PublicEndpoint()
        {

            return Ok("This endpoint is public");

        }

        [Authorize]
        [HttpGet("private")]
        public IActionResult PrivateEndpoint()
        {

            return Ok("You are authenticated successfully 🎉");

        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin")]
        public IActionResult AdminEndpoint()
        {

            return Ok("Welcome Admin 👑");

        }
    }
}