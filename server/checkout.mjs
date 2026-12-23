export function preview(req, res) {

  // Extract quantity from request

  const quantity = req.body?.quantity

  // Validate quantity

  if (

    !Number.isInteger(quantity) ||

    quantity < 1 ||

    quantity > 5

  ) {

    return res.status(400).json({

      success: false,

      message: "Enter a whole number from 1 to 5."

    })

  }

  // Product price in paise

  const unitPaise = 50000

  // Calculate total amount

  const totalPaise = unitPaise * quantity

  // Send successful response

  return res.status(200).json({

    success: true,

    status: "PREVIEW",

    quantity: quantity,

    unitPaise: unitPaise,

    totalPaise: totalPaise,

    currency: "INR",

    message: "Amount calculated successfully"

  })

}