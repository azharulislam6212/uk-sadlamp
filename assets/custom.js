/* Open Impact search drawer from header icon (capture phase so /search is not followed) */
document.addEventListener(
  "click",
  (event) => {
    const trigger = event.target.closest("[aria-controls='search-drawer']");
    if (!trigger) return;

    const drawer = document.getElementById("search-drawer");
    if (!drawer) return;

    event.preventDefault();
    event.stopPropagation();

    if (typeof drawer.show === "function") {
      drawer.open ? drawer.hide() : drawer.show();
    } else {
      drawer.setAttribute("open", "");
    }
  },
  true
);

$(document).ready(function () {
	  /*_____ Video _____*/
	$(document).on("click", ".vidBlk .playBtn", function () {
		let sec = $(this).parents("section");
		sec.find(".video_popup").fadeIn();
		let src = sec.find(".video_popup iframe").attr("data-src");
		sec.find(".video_popup iframe").attr("src", src);
	});
	$(document).on("click", ".video_popup .crossBtn", function () {
		$(".video_popup iframe").attr("src", "");
		$(".video_popup").fadeOut();
	});
	/*_____ Slick Static Features Slider _____*/
	$("#slick-seen").slick({
		dots: false,
		arrows: false,
		infinite: true,
		autoplay: true,
		autoplaySpeed: 0,
		speed: 5000,
		pauseOnHover: true,
		cssEase: 'linear',
		slidesToShow: 3,
		slidesToScroll: 1,
		responsive: [
			{
				breakpoint: 1199,
				settings: {
					slidesToShow: 5,
				},
			},
            {
				breakpoint: 992,
				settings: {
					slidesToShow: 4,
				},
			},
            {
				breakpoint: 767,
				settings: {
					slidesToShow: 3,
				},
			},
            {
				breakpoint: 576,
				settings: {
					slidesToShow: 2,
				},
			}
		],
	});

	/*_____ Slick Moment Slider _____*/
	$("#slick-testimonial").slick({
		dots: true,
		arrows: false,
		infinite: false,
		speed: 1000,
		slidesToShow: 3,
		slidesToScroll: 1,
		responsive: [
			{
				breakpoint: 769,
				settings: {
					slidesToShow: 2,
				},
			},
			{
				breakpoint: 580,
				settings: {
					slidesToShow: 1,
				},
			},
		],
	})
	$(".prev_btn").click(function () {
		$("#slick-testimonial").slick("slickPrev")
	})
	$(".next_btn").click(function () {
		$("#slick-testimonial").slick("slickNext")
	})
	$(".prev_btn").addClass("slick-disabled")
	$("#slick-testimonial").on("afterChange", function () {
		if ($(".slick-prev").hasClass("slick-disabled")) {
			$(".prev_btn").addClass("slick-disabled")
		} else {
			$(".prev_btn").removeClass("slick-disabled")
		}
		if ($(".slick-next").hasClass("slick-disabled")) {
			$(".next_btn").addClass("slick-disabled")
		} else {
			$(".next_btn").removeClass("slick-disabled")
		}
	})

  $("#slick-partner").slick({
		slidesToShow: 5,
		slidesToScroll: 1,
        dots: false,
		arrows: false,
		infinite: true,
		autoplay: true,
		autoplaySpeed: 0,
		speed: 5000,
		pauseOnHover: true,
		cssEase: 'linear',
		responsive: [
			{
				breakpoint: 769,
				settings: {
					slidesToShow: 3,
				},
			},
			{
				breakpoint: 580,
				settings: {
					slidesToShow: 2,
				},
			},
			{
				breakpoint: 480,
				settings: {
					slidesToShow: 2,
				},
			},
		],
	})

  $("#slick-features").slick({
		dots: false,
		arrows: false,
		infinite: false,
		speed: 1000,
		slidesToShow: 2,
		slidesToScroll: 1,
		focusOnSelect: true,
		asNavFor: "#slick-features-content",
	})
	$("#slick-features-content").slick({
		dots: false,
		arrows: false,
		infinite: false,
		speed: 1000,
		slidesToShow: 1,
		slidesToScroll: 1,
		fade: true,
		cssEase: "linear",
		swipe: false,
		draggable: false,
		asNavFor: "#slick-features",
	})

    // To check If it is in Viewport
var $window = $(window)
function check_if_in_view() {
	$(".num > span").each(function () {
		if ($(this).hasClass("start")) {
			var elementTop = $(this).offset().top
			var elementBottom = elementTop + $(this).outerHeight()

			var viewportTop = $(window).scrollTop()
			var viewportBottom = viewportTop + $(window).height()

			if (elementBottom > viewportTop && elementTop < viewportBottom) {
				$(this).removeClass("start")
				$(".num > span").text()
				var myNumbers = $(this).text()
				if (myNumbers == Math.floor(myNumbers)) {
					$(this).animate(
						{
							Counter: $(this).text(),
						},
						{
							duration: 2800,
							easing: "swing",
							step: function (now) {
								$(this).text(Math.ceil(now) + "")
							},
						}
					)
				}
			}
		}
	})
}

$window.on("scroll", check_if_in_view);
$window.on("load", check_if_in_view);


  
})
