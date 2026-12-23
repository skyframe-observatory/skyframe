from urllib.request import Request, urlopen

UA = {'User-Agent': 'SkyFrameObservatory/catalog-refresh'}
base = 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a013000/a013069/'
names = [
    'TESSFLleadimageenlarged_print.jpg',
    'TESS_First__Light_Quarter_print.jpg',
    'TESS_First_Light_Cam1.jpg',
    'TESS_First_Light_Camera1.jpg',
    'TESS_Camera1.jpg',
    'TESS_First__Light_Cam1.jpg',
    'TESS_First_Light_Camera_1.jpg',
    'tess_first_light_camera1.jpg',
    'TESS_First__Light_NoLabels.jpg',
    'TESS_First__Light_No_Labels.jpg',
    'TESS_First_Light_NoLabels.jpg',
    'TESS_First__Light.jpg',
]
for name in names:
    url = base + name
    try:
        with urlopen(Request(url, headers=UA, method='HEAD'), timeout=20) as response:
            print(response.status, response.headers.get('Content-Length'), url)
    except Exception as error:
        print('FAIL', name, error)
